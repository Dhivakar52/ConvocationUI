import {
  generateXlsxBuffer,
  type XlsxWorkerRequest,
  type XlsxWorkerResponse,
} from './xlsxExport.worker'

type ExcelCell = string | number | boolean | null | undefined

const XLSX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

const triggerBlobDownload = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 15000)
}

const assertValidXlsxBuffer = (buffer: ArrayBuffer) => {
  if (!buffer || buffer.byteLength < 22) {
    throw new Error('Generated Excel workbook is empty or invalid.')
  }
  const sig = new Uint8Array(buffer, 0, 4)
  // Valid ZIP / XLSX starts with PK\x03\x04
  if (sig[0] !== 0x50 || sig[1] !== 0x4b || sig[2] !== 0x03 || sig[3] !== 0x04) {
    throw new Error('Generated file is not a valid XLSX archive.')
  }
}

export async function exportLargeToXlsx(
  fileName: string,
  sheetName: string,
  headers: string[],
  rows: ExcelCell[][],
  onProgress?: (percent: number) => void,
): Promise<void> {
  if (typeof Worker !== 'undefined') {
    const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const worker = new Worker(
        new URL('./xlsxExport.worker.ts', import.meta.url),
        { type: 'module' },
      )

      worker.onmessage = (event: MessageEvent<XlsxWorkerResponse>) => {
        const msg = event.data
        if (msg.type === 'progress') {
          onProgress?.(msg.percent)
          return
        }
        if (msg.type === 'done') {
          worker.terminate()
          resolve(msg.buffer)
          return
        }
        if (msg.type === 'error') {
          worker.terminate()
          reject(new Error(msg.message || 'Excel generation failed.'))
        }
      }

      worker.onerror = (err) => {
        worker.terminate()
        reject(
          new Error(err.message || 'Excel export worker encountered an error.'),
        )
      }

      const payload: XlsxWorkerRequest = { sheetName, headers, rows }
      worker.postMessage(payload)
    })

    assertValidXlsxBuffer(buffer)
    const blob = new Blob([buffer], { type: XLSX_MIME_TYPE })
    triggerBlobDownload(blob, fileName)
    return
  }

  const buffer = await generateXlsxBuffer(sheetName, headers, rows, onProgress)
  assertValidXlsxBuffer(buffer)
  const blob = new Blob([buffer], { type: XLSX_MIME_TYPE })
  triggerBlobDownload(blob, fileName)
}

export async function exportToXlsx(
  fileName: string,
  sheetName: string,
  headers: string[],
  rows: ExcelCell[][],
) {
  await exportLargeToXlsx(fileName, sheetName, headers, rows)
}

const escapeXml = (value: ExcelCell) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

export function exportToExcel(
  fileName: string,
  sheetName: string,
  headers: string[],
  rows: ExcelCell[][],
) {
  const makeCell = (value: ExcelCell, styleId?: string) => {
    const type = typeof value === 'number' ? 'Number' : 'String'
    const style = styleId ? ` ss:StyleID="${styleId}"` : ''
    return `<Cell${style}><Data ss:Type="${type}">${escapeXml(value)}</Data></Cell>`
  }

  const worksheetRows = [
    `<Row>${headers.map((header) => makeCell(header, 'Header')).join('')}</Row>`,
    ...rows.map((row) => `<Row>${row.map((value) => makeCell(value)).join('')}</Row>`),
  ].join('')

  const workbook = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Center"/><Font ss:FontName="Calibri" ss:Size="11"/></Style>
  <Style ss:ID="Header"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1"/></Style>
 </Styles>
 <Worksheet ss:Name="${escapeXml(sheetName).slice(0, 31)}">
  <Table>${worksheetRows}</Table>
  <WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><FreezePanes/><FrozenNoSplit/><SplitHorizontal>1</SplitHorizontal><TopRowBottomPane>1</TopRowBottomPane><ActivePane>2</ActivePane></WorksheetOptions>
 </Worksheet>
</Workbook>`

  const blob = new Blob([workbook], { type: 'application/vnd.ms-excel;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${fileName}.xls`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

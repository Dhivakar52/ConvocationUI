import JSZip from 'jszip'
import {
  generateXlsxBuffer,
  type XlsxWorkerRequest,
  type XlsxWorkerResponse,
} from './xlsxExport.worker'

type ExcelCell = string | number | boolean | null | undefined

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

export async function exportLargeToXlsx(
  fileName: string,
  sheetName: string,
  headers: string[],
  rows: ExcelCell[][],
  onProgress?: (percent: number) => void,
): Promise<void> {
  const xlsxMime =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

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

    const blob = new Blob([buffer], { type: xlsxMime })
    triggerBlobDownload(blob, fileName)
    return
  }

  const buffer = await generateXlsxBuffer(sheetName, headers, rows, onProgress)
  const blob = new Blob([buffer], { type: xlsxMime })
  triggerBlobDownload(blob, fileName)
}

const escapeXml = (value: ExcelCell) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

const toExcelColumn = (index: number): string => {
  let col = ''
  let n = index
  while (n >= 0) {
    col = String.fromCharCode((n % 26) + 65) + col
    n = Math.floor(n / 26) - 1
  }
  return col
}

export async function exportToXlsx(
  fileName: string,
  sheetName: string,
  headers: string[],
  rows: ExcelCell[][],
) {
  const safeSheet = escapeXml(sheetName).slice(0, 31) || 'Sheet1'
  const lastCol = toExcelColumn(Math.max(headers.length - 1, 0))
  const allRows: ExcelCell[][] = [headers, ...rows]

  const rowsXml = allRows
    .map((row, rowIndex) => {
      const r = rowIndex + 1
      const cellsXml = row
        .map((cell, colIndex) => {
          const ref = `${toExcelColumn(colIndex)}${r}`
          if (typeof cell === 'number' && Number.isFinite(cell)) {
            const style = rowIndex === 0 ? ' s="1"' : ''
            return `<c r="${ref}"${style}><v>${cell}</v></c>`
          }
          const style = rowIndex === 0 ? ' s="1"' : ''
          return `<c r="${ref}" t="inlineStr"${style}><is><t>${escapeXml(cell)}</t></is></c>`
        })
        .join('')
      return `<row r="${r}">${cellsXml}</row>`
    })
    .join('')

  const zip = new JSZip()
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`,
  )
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
  )
  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="${safeSheet}" sheetId="1" r:id="rId1"/></sheets>
</workbook>`,
  )
  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
  )
  zip.file(
    'xl/styles.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
  </cellXfs>
</styleSheet>`,
  )
  zip.file(
    'xl/worksheets/sheet1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${rowsXml}</sheetData>
  <autoFilter ref="A1:${lastCol}${allRows.length}"/>
</worksheet>`,
  )

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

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

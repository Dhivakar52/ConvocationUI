type ExcelCell = string | number | boolean | null | undefined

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

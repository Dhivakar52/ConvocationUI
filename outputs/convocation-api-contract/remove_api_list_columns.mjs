import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "/Users/mani/Desktop/CampusTrustFE/outputs/convocation-api-contract";
const inputPath = `${outputDir}/Convocation_API_Contract_Normal.xlsx`;
const outputPath = `${outputDir}/Convocation_API_Contract_Final.xlsx`;

const input = await FileBlob.load(inputPath);
const workbook = await SpreadsheetFile.importXlsx(input);
const sheet = workbook.worksheets.getItem("API List");

sheet.tables.getItem("ConvocationApiList").delete();
sheet.unmergeCells("A2:G2");
sheet.unmergeCells("A3:G3");
sheet.getRange("F1:G24").clear({ applyTo: "all" });
sheet.mergeCells("A2:E2");
sheet.mergeCells("A3:E3");

const table = sheet.tables.add("A6:E24", true, "ConvocationApiList");
table.style = "TableStyleLight1";
table.showFilterButton = true;

sheet.getRange("A6:E24").format.fill = "#FFFFFF";
sheet.getRange("A6:E24").format.borders = {
  preset: "all",
  style: "thin",
  color: "#D9D9D9",
};
sheet.getRange("A6:E6").format = {
  fill: "#F2F2F2",
  font: { name: "Arial", size: 10, bold: true, color: "#222222" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  borders: { preset: "all", style: "thin", color: "#BFBFBF" },
};
sheet.getRange("A7:E24").format.fill = "#FFFFFF";
sheet.getRange("A4:E4").format.borders = {
  bottom: { style: "thin", color: "#B9C6D8" },
};

workbook.recalculate();

const check = await workbook.inspect({
  kind: "table",
  range: "API List!A1:E24",
  include: "values,formulas",
  tableMaxRows: 25,
  tableMaxCols: 6,
});
console.log(check.ndjson);

const errorScan = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!",
  options: { useRegex: true, maxResults: 100 },
  summary: "final formula error scan",
});
console.log(errorScan.ndjson);

const preview = await workbook.render({
  sheetName: "API List",
  range: "A1:E24",
  scale: 1,
  format: "png",
});
await fs.writeFile(`${outputDir}/final-api-list-preview.png`, new Uint8Array(await preview.arrayBuffer()));

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(`Saved ${outputPath}`);

import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "/Users/mani/Desktop/CampusTrustFE/outputs/convocation-api-contract";
const inputPath = `${outputDir}/Convocation_API_Contract_Final.xlsx`;
const outputPath = `${outputDir}/Convocation_API_Contract_With_Serial_Number.xlsx`;

const input = await FileBlob.load(inputPath);
const workbook = await SpreadsheetFile.importXlsx(input);
const serialNumbers = Array.from({ length: 18 }, (_, index) => [index + 1]);

for (const sheetName of ["API List", "Payload Examples"]) {
  const sheet = workbook.worksheets.getItem(sheetName);
  sheet.getRange("A6").values = [["S.No."]];
  sheet.getRange("A7:A24").values = serialNumbers;
  sheet.getRange("A7:A24").format.numberFormat = "0";
  sheet.getRange("A7:A24").format.horizontalAlignment = "center";
}

workbook.recalculate();

const check = await workbook.inspect({
  kind: "table",
  range: "API List!A6:E24",
  include: "values,formulas",
  tableMaxRows: 20,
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

const apiPreview = await workbook.render({
  sheetName: "API List",
  range: "A1:E24",
  scale: 1,
  format: "png",
});
await fs.writeFile(`${outputDir}/serial-api-list-preview.png`, new Uint8Array(await apiPreview.arrayBuffer()));

const payloadPreview = await workbook.render({
  sheetName: "Payload Examples",
  range: "A1:C12",
  scale: 1,
  format: "png",
});
await fs.writeFile(`${outputDir}/serial-payload-preview.png`, new Uint8Array(await payloadPreview.arrayBuffer()));

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(`Saved ${outputPath}`);

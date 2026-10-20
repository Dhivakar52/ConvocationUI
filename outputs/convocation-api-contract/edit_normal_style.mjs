import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "/Users/mani/Desktop/CampusTrustFE/outputs/convocation-api-contract";
const inputPath = `${outputDir}/Convocation_API_Contract.xlsx`;
const outputPath = `${outputDir}/Convocation_API_Contract_Normal.xlsx`;

const input = await FileBlob.load(inputPath);
const workbook = await SpreadsheetFile.importXlsx(input);

const configurations = [
  { sheetName: "API List", range: "A6:G24", header: "A6:G6", body: "A7:G24", tableName: "ConvocationApiList" },
  { sheetName: "Payload Examples", range: "A6:F24", header: "A6:F6", body: "A7:F24", tableName: "ConvocationPayloadExamples" },
];

for (const config of configurations) {
  const sheet = workbook.worksheets.getItem(config.sheetName);
  const table = sheet.tables.getItem(config.tableName);
  table.style = "TableStyleLight1";

  sheet.getRange(config.range).format.fill = "#FFFFFF";
  sheet.getRange(config.range).format.borders = {
    preset: "all",
    style: "thin",
    color: "#D9D9D9",
  };
  sheet.getRange(config.header).format = {
    fill: "#F2F2F2",
    font: { name: "Arial", size: 10, bold: true, color: "#222222" },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    borders: { preset: "all", style: "thin", color: "#BFBFBF" },
  };
  sheet.getRange(config.body).format.fill = "#FFFFFF";
  sheet.getRange("A2").format.font = {
    name: "Arial",
    size: 16,
    bold: true,
    color: "#222222",
  };
  sheet.getRange("A3").format.font = {
    name: "Arial",
    size: 10,
    italic: true,
    color: "#666666",
  };
  sheet.tabColor = "#A6A6A6";
}

workbook.recalculate();

const preview = await workbook.render({
  sheetName: "API List",
  range: "A1:G24",
  scale: 1,
  format: "png",
});
await fs.writeFile(`${outputDir}/normal-style-preview.png`, new Uint8Array(await preview.arrayBuffer()));

const payloadPreview = await workbook.render({
  sheetName: "Payload Examples",
  range: "A1:F10",
  scale: 0.8,
  format: "png",
});
await fs.writeFile(`${outputDir}/normal-payload-preview.png`, new Uint8Array(await payloadPreview.arrayBuffer()));

const errorScan = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!",
  options: { useRegex: true, maxResults: 100 },
  summary: "final formula error scan",
});
console.log(errorScan.ndjson);

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(`Saved ${outputPath}`);

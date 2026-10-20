import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = "/Users/mani/Desktop/CampusTrustFE/outputs/convocation-api-contract";
const outputPath = `${outputDir}/Convocation_API_Contract.xlsx`;

const endpoints = [
  {
    id: "CONV-001", menu: "Student List", operation: "List and filter students", method: "GET",
    endpoint: "/api/convocations/{eventId}/students",
    request: `Query: page=1&pageSize=20&search=Karthik&level=UG&course=BCA&duration=3 Years&status=Verified`,
    response: `{"success":true,"data":{"summary":{"total":5300,"verified":3689,"pending":1581,"failed":30},"items":[{"studentId":"RA2211003010198","name":"Karthik Raman","level":"UG","course":"BCA","duration":"3 Years","officialEmail":"karthik.raman@srmist.edu.in","personalEmail":"karthik.raman@gmail.com","mobileNumber":"+91 98401 23456","degreeRegistered":true,"photoReceived":true,"degreeMode":"In-Person","convocationRegistered":true,"gownPaid":true,"verificationStatus":"Verified","guestCount":2,"seatNumber":"MG-1 · H-105 · C08"}],"pagination":{"page":1,"pageSize":20,"total":5300,"totalPages":265}}}`,
    source: "Students/StudentsPage.tsx",
  },
  {
    id: "CONV-002", menu: "Student List", operation: "Get student and guest details", method: "GET",
    endpoint: "/api/convocations/{eventId}/students/{studentId}", request: "Path: eventId, studentId",
    response: `{"success":true,"data":{"studentId":"RA2211003010198","registrationNumber":"RA2211003010198","name":"Karthik Raman","department":"BCA","level":"UG","program":"BCA","officialEmail":"karthik.raman@srmist.edu.in","personalEmail":"karthik.raman@gmail.com","mobileNumber":"+91 98401 23456","verificationStatus":"Verified","seatNumber":"MG-1 · H-105 · C08","guests":[{"guestId":101,"name":"Ramanathan K.","relationship":"Father","mobile":"+91 98401 88921","idStatus":"Verified"}]}}`,
    source: "Students/StudentsPage.tsx",
  },
  {
    id: "CONV-003", menu: "Student List", operation: "Import student registry", method: "POST",
    endpoint: "/api/convocations/{eventId}/students/import", request: "multipart/form-data: file=<students.xlsx>, duplicatePolicy=update",
    response: `{"success":true,"data":{"jobId":"IMP-2026-0012","received":5300,"created":5200,"updated":90,"rejected":10,"status":"Completed","errorFileUrl":"/api/imports/IMP-2026-0012/errors"}}`,
    source: "Students/ImportModal.tsx",
  },
  {
    id: "CONV-004", menu: "Common", operation: "Scanner or manual student lookup", method: "GET",
    endpoint: "/api/convocations/{eventId}/students/lookup", request: "Query: query=RA2211003010198",
    response: `{"success":true,"data":{"studentId":"RA2211003010198","name":"Karthik Raman","verificationStatus":"Verified","registrationStatus":"Complete","seatNumber":"MG-1 · H-105 · C08","tagIssued":true,"gownPaid":true,"gownReceived":true,"gownReturned":false,"refreshmentReceived":false,"bundleStatus":"Pending"}}`,
    source: "Registration, Gown, Refreshments, Certificate screens",
  },
  {
    id: "CONV-005", menu: "Seat List", operation: "Get auditorium seat map", method: "GET",
    endpoint: "/api/convocations/{eventId}/seats", request: "Query: venueId=VEN-001&department=BCA&status=Allocated",
    response: `{"success":true,"data":{"summary":{"total":360,"allocated":310,"available":45,"blocked":5},"venue":{"venueId":"VEN-001","name":"SRM Convention Centre"},"seats":[{"seatId":"H105-C08","hall":"H-105","row":"C","number":8,"status":"Allocated","department":"BCA","student":{"studentId":"RA2211003010198","name":"Karthik Raman","level":"UG","gownPaid":true,"guestCount":2}}]}}`,
    source: "SeatList/SeatListPage.tsx",
  },
  {
    id: "CONV-006", menu: "Seat List", operation: "Assign or reassign a seat", method: "PATCH",
    endpoint: "/api/convocations/{eventId}/seats/{seatId}/assignment", request: `{"studentId":"RA2211003010198","reason":"Manual allocation","version":3}`,
    response: `{"success":true,"message":"Seat assigned","data":{"seatId":"H105-C08","seatNumber":"MG-1 · H-105 · C08","status":"Allocated","studentId":"RA2211003010198","updatedAt":"2026-10-12T10:15:00+05:30","version":4}}`,
    source: "SeatList/SeatListPage.tsx",
  },
  {
    id: "CONV-007", menu: "Seat List", operation: "Release a seat", method: "DELETE",
    endpoint: "/api/convocations/{eventId}/seats/{seatId}/assignment", request: `{"reason":"Student not attending","version":4}`,
    response: `{"success":true,"message":"Seat released","data":{"seatId":"H105-C08","status":"Available","studentId":null,"updatedAt":"2026-10-12T10:18:00+05:30","version":5}}`,
    source: "SeatList/SeatListPage.tsx",
  },
  {
    id: "CONV-008", menu: "Registration Desk", operation: "List desk candidates", method: "GET",
    endpoint: "/api/convocations/{eventId}/registration-desk/students", request: "Query: page=1&pageSize=20&search=RA2211003010198&tagStatus=Pending&tokenStatus=Pending",
    response: `{"success":true,"data":{"summary":{"total":5300,"tagsIssued":3600,"tokensIssued":3550,"bothIssued":3500},"items":[{"studentId":"RA2211003010198","name":"Karthik Raman","registrationStatus":"Complete","verificationStatus":"Verified","seatNumber":"MG-1 · H-105 · C08","tagIssued":false,"refreshmentTokenIssued":false,"gownPaid":true}],"pagination":{"page":1,"pageSize":20,"total":5300,"totalPages":265}}}`,
    source: "RegistrationDesk/RegistrationDeskPage.tsx",
  },
  {
    id: "CONV-009", menu: "Registration Desk", operation: "Issue or revoke RFID tag", method: "PATCH",
    endpoint: "/api/convocations/{eventId}/registration-desk/students/{studentId}/tag", request: `{"issued":true,"tagCode":"RFID-SRM-000198","deskId":"DESK-04"}`,
    response: `{"success":true,"message":"Tag issued","data":{"studentId":"RA2211003010198","tagIssued":true,"tagCode":"RFID-SRM-000198","issuedAt":"2026-10-12T10:25:00+05:30","issuedBy":"EMP0042"}}`,
    source: "RegistrationDesk/RegistrationDeskPage.tsx",
  },
  {
    id: "CONV-010", menu: "Registration Desk", operation: "Issue or revoke refreshment token", method: "PATCH",
    endpoint: "/api/convocations/{eventId}/registration-desk/students/{studentId}/refreshment-token", request: `{"issued":true,"quantity":3,"deskId":"DESK-04"}`,
    response: `{"success":true,"message":"Refreshment tokens issued","data":{"studentId":"RA2211003010198","tokenIssued":true,"quantity":3,"issuedAt":"2026-10-12T10:27:00+05:30","issuedBy":"EMP0042"}}`,
    source: "RegistrationDesk/RegistrationDeskPage.tsx",
  },
  {
    id: "CONV-011", menu: "Gown Issuance", operation: "List gown status", method: "GET",
    endpoint: "/api/convocations/{eventId}/gowns/students", request: "Query: page=1&pageSize=20&search=Karthik&paymentStatus=Paid&receivedStatus=Yes&returnStatus=No",
    response: `{"success":true,"data":{"summary":{"gownPaid":4800,"distributed":4200,"returned":3900,"inStudentHand":300},"items":[{"studentId":"RA2211003010198","name":"Karthik Raman","seatNumber":"MG-1 · H-105 · C08","gownPaid":true,"gownReceived":true,"receivedAt":"2026-10-12T09:20:00+05:30","gownReturned":false,"returnedAt":null}],"pagination":{"page":1,"pageSize":20,"total":5300,"totalPages":265}}}`,
    source: "GownReceiveReturn/GownReceiveReturnPage.tsx",
  },
  {
    id: "CONV-012", menu: "Gown Issuance", operation: "Record gown distribution", method: "PATCH",
    endpoint: "/api/convocations/{eventId}/gowns/students/{studentId}/received", request: `{"received":true,"gownSize":"M","gownCode":"GWN-2048","deskId":"GOWN-02"}`,
    response: `{"success":true,"message":"Gown distribution recorded","data":{"studentId":"RA2211003010198","gownPaid":true,"gownReceived":true,"gownSize":"M","gownCode":"GWN-2048","receivedAt":"2026-10-12T10:35:00+05:30","receivedBy":"EMP0068"}}`,
    source: "GownReceiveReturn/GownReceiveReturnPage.tsx",
  },
  {
    id: "CONV-013", menu: "Gown Issuance", operation: "Record gown return", method: "PATCH",
    endpoint: "/api/convocations/{eventId}/gowns/students/{studentId}/returned", request: `{"returned":true,"condition":"Good","remarks":"No damage","deskId":"GOWN-02"}`,
    response: `{"success":true,"message":"Gown return recorded","data":{"studentId":"RA2211003010198","gownReturned":true,"condition":"Good","returnedAt":"2026-10-12T16:40:00+05:30","returnedBy":"EMP0068"}}`,
    source: "GownReceiveReturn/GownReceiveReturnPage.tsx",
  },
  {
    id: "CONV-014", menu: "Refreshments", operation: "List refreshment distribution", method: "GET",
    endpoint: "/api/convocations/{eventId}/refreshments/students", request: "Query: page=1&pageSize=20&search=Karthik&distributionStatus=Pending",
    response: `{"success":true,"data":{"summary":{"totalCandidates":5300,"distributed":4200,"pending":1100,"totalMealTokens":9800},"items":[{"studentId":"RA2211003010198","name":"Karthik Raman","guestCount":2,"tokenQuantity":3,"refreshmentTokenIssued":true,"refreshmentReceived":false,"receivedAt":null}],"pagination":{"page":1,"pageSize":20,"total":5300,"totalPages":265}}}`,
    source: "Refreshments/RefreshmentsPage.tsx",
  },
  {
    id: "CONV-015", menu: "Refreshments", operation: "Record meal/token distribution", method: "PATCH",
    endpoint: "/api/convocations/{eventId}/refreshments/students/{studentId}/distribution", request: `{"received":true,"studentTokens":1,"guestTokens":2,"counterId":"FOOD-05"}`,
    response: `{"success":true,"message":"Refreshments distributed","data":{"studentId":"RA2211003010198","refreshmentReceived":true,"totalTokens":3,"receivedAt":"2026-10-12T12:10:00+05:30","receivedBy":"EMP0091"}}`,
    source: "Refreshments/RefreshmentsPage.tsx",
  },
  {
    id: "CONV-016", menu: "Certificate Bundle", operation: "List certificate bundles", method: "GET",
    endpoint: "/api/convocations/{eventId}/certificate-bundles", request: "Query: page=1&pageSize=20&search=BND-BCA-001&status=Pending&course=BCA",
    response: `{"success":true,"data":{"summary":{"total":5300,"handedOver":4100,"pending":1200},"items":[{"bundleId":"BND-BCA-001","studentId":"RA2211003010198","studentName":"Karthik Raman","course":"BCA","seatNumber":"MG-1 · H-105 · C08","facultyAssigned":"Dr. Ramesh Kumar","registrationStatus":"Complete","gownPaid":true,"bundleStatus":"Pending","handedOverAt":null}],"pagination":{"page":1,"pageSize":20,"total":5300,"totalPages":265}}}`,
    source: "CertificateBundle/CertificateBundlePage.tsx",
  },
  {
    id: "CONV-017", menu: "Certificate Bundle", operation: "Record certificate handover", method: "PATCH",
    endpoint: "/api/convocations/{eventId}/certificate-bundles/{bundleId}/handover", request: `{"studentId":"RA2211003010198","handedOver":true,"verificationMethod":"Face","deskId":"CERT-03","remarks":"Identity verified"}`,
    response: `{"success":true,"message":"Certificate bundle handed over","data":{"bundleId":"BND-BCA-001","studentId":"RA2211003010198","bundleStatus":"Handed Over","handedOverAt":"2026-10-12T15:30:00+05:30","handedOverBy":"EMP0104"}}`,
    source: "CertificateBundle/CertificateBundlePage.tsx",
  },
  {
    id: "CONV-018", menu: "Common", operation: "Get filter dropdown values", method: "GET",
    endpoint: "/api/convocations/{eventId}/metadata", request: "Path: eventId",
    response: `{"success":true,"data":{"levels":["UG","PG"],"courses":["BCA","BBA","MCA","MBA"],"durations":["2 Years","3 Years"],"venues":[{"venueId":"VEN-001","name":"SRM Convention Centre"}],"statuses":{"verification":["Verified","Pending","Failed"],"yesNo":["Yes","No"]}}}`,
    source: "AdminConvocationPortal.tsx and submenu filters",
  },
];

const errorExample = `{"success":false,"error":{"code":"CONVOCATION_VALIDATION_ERROR","message":"Request could not be completed","details":[{"field":"studentId","message":"Student is not eligible for this action"}],"traceId":"f5b839d0"}}`;

const workbook = Workbook.create();
const listSheet = workbook.worksheets.add("API List");
const payloadSheet = workbook.worksheets.add("Payload Examples");
const font = "Arial";

function applyTitle(sheet, title, subtitle, endColumn) {
  sheet.showGridLines = false;
  sheet.getRange(`A2:${endColumn}2`).merge();
  sheet.getRange("A2").values = [[title]];
  sheet.getRange("A2").format.font = { name: font, size: 16, bold: true, color: "#10233F" };
  sheet.getRange(`A3:${endColumn}3`).merge();
  sheet.getRange("A3").values = [[subtitle]];
  sheet.getRange("A3").format.font = { name: font, size: 10, italic: true, color: "#5F6F85" };
  sheet.getRange(`A4:${endColumn}4`).format.borders = { bottom: { style: "thin", color: "#B9C6D8" } };
}

applyTitle(
  listSheet,
  "Convocation API contract",
  "Proposed backend endpoints derived from the current Convocation submenu workflows. All endpoints require a Bearer token and use JSON unless noted.",
  "G",
);

listSheet.getRange("A6:G6").values = [["API ID", "Submenu", "Operation", "Method", "Endpoint", "Authentication", "Frontend source"]];
listSheet.getRange(`A7:G${6 + endpoints.length}`).values = endpoints.map((item) => [
  item.id, item.menu, item.operation, item.method, item.endpoint, "Bearer token", item.source,
]);
const listTable = listSheet.tables.add(`A6:G${6 + endpoints.length}`, true, "ConvocationApiList");
listTable.style = "TableStyleMedium2";
listTable.showFilterButton = true;
listSheet.getRange(`A6:G${6 + endpoints.length}`).format.font = { name: font, size: 10, color: "#1F2937" };
listSheet.getRange("A6:G6").format = {
  fill: "#163A63",
  font: { name: font, size: 10, bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
listSheet.getRange(`A7:G${6 + endpoints.length}`).format.verticalAlignment = "center";
listSheet.getRange(`C7:C${6 + endpoints.length}`).format.wrapText = true;
listSheet.getRange(`E7:E${6 + endpoints.length}`).format.wrapText = true;
listSheet.getRange(`G7:G${6 + endpoints.length}`).format.wrapText = true;
listSheet.getRange("A:A").format.columnWidth = 12;
listSheet.getRange("B:B").format.columnWidth = 21;
listSheet.getRange("C:C").format.columnWidth = 30;
listSheet.getRange("D:D").format.columnWidth = 10;
listSheet.getRange("E:E").format.columnWidth = 58;
listSheet.getRange("F:F").format.columnWidth = 16;
listSheet.getRange("G:G").format.columnWidth = 36;
listSheet.getRange(`A7:G${6 + endpoints.length}`).format.rowHeight = 35;
listSheet.freezePanes.freezeRows(6);
listSheet.tabColor = "#163A63";

applyTitle(
  payloadSheet,
  "Request and response examples",
  "Replace {eventId}, {studentId}, {seatId}, and {bundleId} with server identifiers. Mutation responses include audit fields for operational traceability.",
  "F",
);

payloadSheet.getRange("A6:F6").values = [["API ID", "Submenu", "Endpoint", "Request example", "Success response example", "Standard error response"]];
payloadSheet.getRange(`A7:F${6 + endpoints.length}`).values = endpoints.map((item) => [
  item.id, item.menu, `${item.method} ${item.endpoint}`, item.request, item.response, errorExample,
]);
const payloadTable = payloadSheet.tables.add(`A6:F${6 + endpoints.length}`, true, "ConvocationPayloadExamples");
payloadTable.style = "TableStyleMedium2";
payloadTable.showFilterButton = true;
payloadSheet.getRange(`A6:F${6 + endpoints.length}`).format.font = { name: font, size: 9, color: "#1F2937" };
payloadSheet.getRange("A6:F6").format = {
  fill: "#163A63",
  font: { name: font, size: 10, bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
payloadSheet.getRange(`A7:F${6 + endpoints.length}`).format.wrapText = true;
payloadSheet.getRange(`A7:F${6 + endpoints.length}`).format.verticalAlignment = "top";
payloadSheet.getRange("A:A").format.columnWidth = 12;
payloadSheet.getRange("B:B").format.columnWidth = 21;
payloadSheet.getRange("C:C").format.columnWidth = 56;
payloadSheet.getRange("D:D").format.columnWidth = 50;
payloadSheet.getRange("E:E").format.columnWidth = 78;
payloadSheet.getRange("F:F").format.columnWidth = 58;
payloadSheet.getRange(`A7:F${6 + endpoints.length}`).format.rowHeight = 118;
payloadSheet.freezePanes.freezeRows(6);
payloadSheet.freezePanes.freezeColumns(2);
payloadSheet.tabColor = "#426B9B";

workbook.recalculate();

const listInspect = await workbook.inspect({
  kind: "table",
  range: `API List!A1:G${6 + endpoints.length}`,
  include: "values,formulas",
  tableMaxRows: 25,
  tableMaxCols: 8,
});
console.log(listInspect.ndjson);

const errorScan = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!",
  options: { useRegex: true, maxResults: 100 },
  summary: "final formula error scan",
});
console.log(errorScan.ndjson);

await fs.mkdir(outputDir, { recursive: true });
const listPreview = await workbook.render({ sheetName: "API List", range: `A1:G${6 + endpoints.length}`, scale: 1, format: "png" });
await fs.writeFile(`${outputDir}/api-list-preview.png`, new Uint8Array(await listPreview.arrayBuffer()));
const payloadPreview = await workbook.render({ sheetName: "Payload Examples", range: "A1:F12", scale: 0.7, format: "png" });
await fs.writeFile(`${outputDir}/payload-preview.png`, new Uint8Array(await payloadPreview.arrayBuffer()));

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(`Saved ${outputPath}`);

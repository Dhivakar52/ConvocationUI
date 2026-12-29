import JSZip from "jszip";

export type ExcelCell = string | number | boolean | null | undefined;

export interface XlsxWorkerRequest {
  sheetName: string;
  headers: string[];
  rows: ExcelCell[][];
}

export type XlsxWorkerResponse =
  | { type: "progress"; percent: number }
  | { type: "done"; buffer: ArrayBuffer }
  | { type: "error"; message: string };

const XML_INVALID_CHARS_RE =
  // eslint-disable-next-line no-control-regex
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;

const escapeXml = (value: string): string =>
  value
    .replace(XML_INVALID_CHARS_RE, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const toExcelColumn = (index: number): string => {
  let col = "";
  let n = index;
  while (n >= 0) {
    col = String.fromCharCode((n % 26) + 65) + col;
    n = Math.floor(n / 26) - 1;
  }
  return col;
};

const buildColumnCache = (count: number): string[] => {
  const cols: string[] = new Array(count);
  for (let i = 0; i < count; i += 1) {
    cols[i] = toExcelColumn(i);
  }
  return cols;
};

const concatUint8Arrays = (chunks: Uint8Array[]): Uint8Array => {
  let totalLength = 0;
  for (let i = 0; i < chunks.length; i += 1) {
    totalLength += chunks[i].byteLength;
  }
  const merged = new Uint8Array(totalLength);
  let offset = 0;
  for (let i = 0; i < chunks.length; i += 1) {
    merged.set(chunks[i], offset);
    offset += chunks[i].byteLength;
  }
  chunks.length = 0;
  return merged;
};

const CHUNK_ROW_COUNT = 2500;
const SHARED_STRING_CHUNK_SIZE = 10000;

export async function generateXlsxBuffer(
  sheetName: string,
  headers: string[],
  rows: ExcelCell[][],
  onProgress?: (percent: number) => void,
): Promise<ArrayBuffer> {
  const safeSheet =
    escapeXml(sheetName.replace(/[\\/?*[\]:]/g, " ").trim()).slice(0, 31) ||
    "Sheet1";
  const colCount = Math.max(headers.length, 1);
  const colLetters = buildColumnCache(colCount);
  const lastCol = colLetters[headers.length > 0 ? headers.length - 1 : 0];
  const totalRows = rows.length + 1;

  const encoder = new TextEncoder();
  const ssMap = new Map<string, number>();
  const ssList: string[] = [];
  let totalStringRefs = 0;

  const internString = (raw: string): number => {
    totalStringRefs += 1;
    const existing = ssMap.get(raw);
    if (existing !== undefined) return existing;
    const idx = ssList.length;
    ssMap.set(raw, idx);
    ssList.push(raw);
    return idx;
  };

  const sheetChunks: Uint8Array[] = [
    encoder.encode(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        "<sheetData>",
    ),
  ];

  let lineBuf: string[] = [];
  lineBuf.push('<row r="1">');
  for (let c = 0; c < headers.length; c += 1) {
    const idx = internString(String(headers[c] ?? ""));
    lineBuf.push(`<c r="${colLetters[c]}1" t="s" s="1"><v>${idx}</v></c>`);
  }
  lineBuf.push("</row>");

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const r = i + 2;
    lineBuf.push(`<row r="${r}">`);
    for (let c = 0; c < row.length; c += 1) {
      const cell = row[c];
      if (cell === null || cell === undefined || cell === "") continue;
      const col = c < colLetters.length ? colLetters[c] : toExcelColumn(c);
      if (typeof cell === "number" && Number.isFinite(cell)) {
        lineBuf.push(`<c r="${col}${r}"><v>${cell}</v></c>`);
      } else if (typeof cell === "boolean") {
        lineBuf.push(`<c r="${col}${r}" t="b"><v>${cell ? 1 : 0}</v></c>`);
      } else {
        const idx = internString(String(cell));
        lineBuf.push(`<c r="${col}${r}" t="s"><v>${idx}</v></c>`);
      }
    }
    lineBuf.push("</row>");

    if ((i + 1) % CHUNK_ROW_COUNT === 0) {
      sheetChunks.push(encoder.encode(lineBuf.join("")));
      lineBuf = [];
      onProgress?.(Math.min(50, Math.round(((i + 1) / Math.max(rows.length, 1)) * 50)));
    }
  }

  if (lineBuf.length > 0) {
    sheetChunks.push(encoder.encode(lineBuf.join("")));
    lineBuf = [];
  }

  sheetChunks.push(
    encoder.encode(
      `</sheetData><autoFilter ref="A1:${lastCol}${totalRows}"/></worksheet>`,
    ),
  );
  const sheetBytes = concatUint8Arrays(sheetChunks);

  onProgress?.(55);

  const ssChunks: Uint8Array[] = [
    encoder.encode(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${totalStringRefs}" uniqueCount="${ssList.length}">`,
    ),
  ];

  let ssBuf: string[] = [];
  for (let i = 0; i < ssList.length; i += 1) {
    const raw = ssList[i];
    const escaped = escapeXml(raw);
    const preserve = /^\s|\s$/.test(raw) ? ' xml:space="preserve"' : "";
    ssBuf.push(`<si><t${preserve}>${escaped}</t></si>`);
    if ((i + 1) % SHARED_STRING_CHUNK_SIZE === 0) {
      ssChunks.push(encoder.encode(ssBuf.join("")));
      ssBuf = [];
    }
  }
  if (ssBuf.length > 0) {
    ssChunks.push(encoder.encode(ssBuf.join("")));
    ssBuf = [];
  }
  ssChunks.push(encoder.encode("</sst>"));
  const ssBytes = concatUint8Arrays(ssChunks);

  // Release lookup map before compression
  ssMap.clear();
  ssList.length = 0;

  onProgress?.(65);

  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
</Types>`,
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
  );
  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="${safeSheet}" sheetId="1" r:id="rId1"/></sheets>
</workbook>`,
  );
  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
</Relationships>`,
  );
  zip.file(
    "xl/styles.xml",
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
  );
  zip.file("xl/worksheets/sheet1.xml", sheetBytes);
  zip.file("xl/sharedStrings.xml", ssBytes);

  const buffer = await zip.generateAsync(
    {
      type: "arraybuffer",
      compression: "DEFLATE",
      compressionOptions: { level: 1 },
    },
    (metadata) => {
      onProgress?.(65 + Math.round((metadata.percent / 100) * 35));
    },
  );

  return buffer;
}

const workerScope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<XlsxWorkerRequest>) => void) | null;
  postMessage: (message: XlsxWorkerResponse, transfer?: Transferable[]) => void;
};

if (typeof window === "undefined" && typeof workerScope.postMessage === "function") {
  workerScope.onmessage = async (event: MessageEvent<XlsxWorkerRequest>) => {
    try {
      const { sheetName, headers, rows } = event.data;
      const buffer = await generateXlsxBuffer(sheetName, headers, rows, (percent) => {
        workerScope.postMessage({ type: "progress", percent });
      });
      workerScope.postMessage({ type: "done", buffer }, [buffer]);
    } catch (err) {
      workerScope.postMessage({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to generate Excel workbook.",
      });
    }
  };
}

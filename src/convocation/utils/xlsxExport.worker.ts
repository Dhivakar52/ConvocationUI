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
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u0084\u0086-\u009F\uFDD0-\uFDEF\uFFFE\uFFFF]/g;

const LONE_SURROGATE_RE =
  /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/g;

const sanitizeXmlText = (value: string): string => {
  const wellFormed =
    typeof (value as string & { toWellFormed?: () => string }).toWellFormed ===
    "function"
      ? (value as string & { toWellFormed: () => string }).toWellFormed()
      : value.replace(LONE_SURROGATE_RE, (match) =>
          match.length === 2 ? `${match[0]}\uFFFD` : "\uFFFD",
        );

  return wellFormed.replace(XML_INVALID_CHARS_RE, "");
};

const escapeXml = (value: string): string =>
  sanitizeXmlText(value)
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
  const rawSafeSheet =
    sanitizeXmlText(sheetName)
      .replace(/[\\/?*[\]:]/g, " ")
      .trim()
      .slice(0, 31) || "Sheet1";
  const safeSheet = escapeXml(rawSafeSheet);

  let maxCols = headers.length;
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i].length > maxCols) {
      maxCols = rows[i].length;
    }
  }
  const colCount = Math.max(maxCols, 1);
  const colLetters = buildColumnCache(colCount);
  const lastCol = colLetters[colCount - 1];
  const totalRows = rows.length + (headers.length > 0 ? 1 : 0);
  const dimensionRef =
    totalRows > 0 ? `A1:${lastCol}${totalRows}` : "A1";

  const encoder = new TextEncoder();
  const ssMap = new Map<string, number>();
  const ssList: string[] = [];
  let totalStringRefs = 0;

  const internString = (raw: string): number => {
    const clean = sanitizeXmlText(raw);
    totalStringRefs += 1;
    const existing = ssMap.get(clean);
    if (existing !== undefined) return existing;
    const idx = ssList.length;
    ssMap.set(clean, idx);
    ssList.push(clean);
    return idx;
  };

  const sheetChunks: Uint8Array[] = [
    encoder.encode(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        `<dimension ref="${dimensionRef}"/>` +
        '<sheetViews><sheetView tabSelected="1" workbookViewId="0"/></sheetViews>' +
        '<sheetFormatPr defaultRowHeight="15"/>' +
        "<sheetData>",
    ),
  ];

  let lineBuf: string[] = [];
  if (headers.length > 0) {
    lineBuf.push('<row r="1">');
    for (let c = 0; c < headers.length; c += 1) {
      const idx = internString(String(headers[c] ?? ""));
      lineBuf.push(`<c r="${colLetters[c]}1" t="s" s="1"><v>${idx}</v></c>`);
    }
    lineBuf.push("</row>");
  }

  const rowOffset = headers.length > 0 ? 2 : 1;
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const r = i + rowOffset;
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
      onProgress?.(
        Math.min(50, Math.round(((i + 1) / Math.max(rows.length, 1)) * 50)),
      );
    }
  }

  if (lineBuf.length > 0) {
    sheetChunks.push(encoder.encode(lineBuf.join("")));
    lineBuf = [];
  }

  const autoFilterXml =
    headers.length > 0 ? `<autoFilter ref="${dimensionRef}"/>` : "";
  sheetChunks.push(
    encoder.encode(
      `</sheetData>${autoFilterXml}` +
        '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>' +
        "</worksheet>",
    ),
  );
  const sheetBytes = concatUint8Arrays(sheetChunks);

  onProgress?.(55);

  const ssChunks: Uint8Array[] = [
    encoder.encode(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${totalStringRefs}" uniqueCount="${ssList.length}">`,
    ),
  ];

  let ssBuf: string[] = [];
  for (let i = 0; i < ssList.length; i += 1) {
    const raw = ssList[i];
    const escaped = escapeXml(raw);
    const preserve = /^\s|\s$|[\r\n\t]/.test(raw)
      ? ' xml:space="preserve"'
      : "";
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

  const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const fileOpts = { createFolders: false };

  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
</Types>`,
    fileOpts,
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`,
    fileOpts,
  );
  zip.file(
    "docProps/core.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:creator>CampusTrust</dc:creator>
  <cp:lastModifiedBy>CampusTrust</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified>
</cp:coreProperties>`,
    fileOpts,
  );
  zip.file(
    "docProps/app.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Microsoft Excel</Application>
  <DocSecurity>0</DocSecurity>
  <ScaleCrop>false</ScaleCrop>
  <HeadingPairs>
    <vt:vector size="2" baseType="variant">
      <vt:variant><vt:lpstr>Worksheets</vt:lpstr></vt:variant>
      <vt:variant><vt:i4>1</vt:i4></vt:variant>
    </vt:vector>
  </HeadingPairs>
  <TitlesOfParts>
    <vt:vector size="1" baseType="lpstr">
      <vt:lpstr>${safeSheet}</vt:lpstr>
    </vt:vector>
  </TitlesOfParts>
  <LinksUpToDate>false</LinksUpToDate>
  <SharedDoc>false</SharedDoc>
  <HyperlinksChanged>false</HyperlinksChanged>
  <AppVersion>16.0300</AppVersion>
</Properties>`,
    fileOpts,
  );
  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <fileVersion appName="xl" lastEdited="4" lowestEdited="4" rupBuild="4505"/>
  <workbookPr defaultThemeVersion="124226"/>
  <bookViews>
    <workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/>
  </bookViews>
  <sheets>
    <sheet name="${safeSheet}" sheetId="1" r:id="rId1"/>
  </sheets>
  <calcPr calcId="124519"/>
</workbook>`,
    fileOpts,
  );
  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
</Relationships>`,
    fileOpts,
  );
  zip.file(
    "xl/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/><family val="2"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font>
  </fonts>
  <fills count="2">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
  </fills>
  <borders count="1">
    <border><left/><right/><top/><bottom/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
  <dxfs count="0"/>
  <tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>
</styleSheet>`,
    fileOpts,
  );
  zip.file("xl/worksheets/sheet1.xml", sheetBytes, fileOpts);
  zip.file("xl/sharedStrings.xml", ssBytes, fileOpts);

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

if (
  typeof window === "undefined" &&
  typeof workerScope.postMessage === "function"
) {
  workerScope.onmessage = async (event: MessageEvent<XlsxWorkerRequest>) => {
    try {
      const { sheetName, headers, rows } = event.data;
      const buffer = await generateXlsxBuffer(
        sheetName,
        headers,
        rows,
        (percent) => {
          workerScope.postMessage({ type: "progress", percent });
        },
      );
      workerScope.postMessage({ type: "done", buffer }, [buffer]);
    } catch (err) {
      workerScope.postMessage({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Failed to generate Excel workbook.",
      });
    }
  };
}

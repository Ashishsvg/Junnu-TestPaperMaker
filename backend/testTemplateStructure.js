const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser } = require("@xmldom/xmldom");

const inspectTemplate = async () => {
  try {
    const filePath = path.join(__dirname, "templates", "school-template.docx");

    const buffer = fs.readFileSync(filePath);
    const zip = await JSZip.loadAsync(buffer);

    console.log("\n========== DOCX FILE STRUCTURE ==========");

    const files = Object.keys(zip.files);

    files
      .filter((file) => file.startsWith("word/") && !zip.files[file].dir)
      .forEach((file) => console.log(file));

    const documentXml = await zip.file("word/document.xml").async("string");

    const parser = new DOMParser();
    const document = parser.parseFromString(documentXml, "text/xml");

    const getElements = (tag) => document.getElementsByTagName(tag);

    console.log("\n========== DOCUMENT BODY ==========");

    console.log("Paragraphs:", getElements("w:p").length);

    console.log("Tables:", getElements("w:tbl").length);

    console.log("Section properties:", getElements("w:sectPr").length);

    console.log("\n========== PAGE SETTINGS ==========");

    const pageSize = getElements("w:pgSz")[0];
    const margins = getElements("w:pgMar")[0];

    if (pageSize) {
      console.log("Page size:", {
        width: pageSize.getAttribute("w:w"),
        height: pageSize.getAttribute("w:h"),
        orientation: pageSize.getAttribute("w:orient"),
      });
    }

    if (margins) {
      console.log("Margins:", {
        top: margins.getAttribute("w:top"),
        bottom: margins.getAttribute("w:bottom"),
        left: margins.getAttribute("w:left"),
        right: margins.getAttribute("w:right"),
      });
    }

    console.log("\n========== HEADER / FOOTER ==========");

    const headerFiles = files.filter((file) =>
      /^word\/header\d+\.xml$/.test(file),
    );

    const footerFiles = files.filter((file) =>
      /^word\/footer\d+\.xml$/.test(file),
    );

    console.log("Header files:", headerFiles);
    console.log("Footer files:", footerFiles);

    for (const file of [...headerFiles, ...footerFiles]) {
      const xml = await zip.file(file).async("string");
      const parsed = parser.parseFromString(xml, "text/xml");

      const textNodes = Array.from(parsed.getElementsByTagName("w:t"));

      const content = textNodes.map((node) => node.textContent).join(" ");

      console.log(`\n${file}:`);
      console.log(content || "(No text found)");
    }

    console.log("\n========== RELATIONSHIPS ==========");

    const relsFile = zip.file("word/_rels/document.xml.rels");

    if (relsFile) {
      const relsXml = await relsFile.async("string");
      console.log(relsXml);
    }

    console.log("\n========== FIRST 50 BODY ELEMENTS ==========");

    const body = document.getElementsByTagName("w:body")[0];

    let elementIndex = 0;

    for (let i = 0; i < body.childNodes.length && elementIndex < 50; i++) {
      const element = body.childNodes[i];

      if (element.nodeType !== 1) continue;

      elementIndex++;

      const tag = element.localName;

      const text = Array.from(element.getElementsByTagName("w:t"))
        .map((node) => node.textContent)
        .join("");

      const paragraphStyle = element.getElementsByTagName("w:pStyle")[0];

      const alignment = element.getElementsByTagName("w:jc")[0];

      const hasImage =
        element.getElementsByTagName("w:drawing").length > 0 ||
        element.getElementsByTagName("w:pict").length > 0;

      console.log({
        index: elementIndex,
        type: tag === "p" ? "paragraph" : tag === "tbl" ? "table" : tag,
        text: text.trim().slice(0, 180),
        style: paragraphStyle?.getAttribute("w:val") || null,
        alignment: alignment?.getAttribute("w:val") || null,
        hasImage,
      });
    }

    console.log("\nTemplate inspection completed!");
  } catch (error) {
    console.error("Inspection failed:", error.message);
  }
};

inspectTemplate();

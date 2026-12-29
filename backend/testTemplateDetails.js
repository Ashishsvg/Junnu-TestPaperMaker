const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser } = require("@xmldom/xmldom");

const inspect = async () => {
  const filePath = path.join(__dirname, "templates", "school-template.docx");

  const zip = await JSZip.loadAsync(fs.readFileSync(filePath));

  const parser = new DOMParser();

  const parseXML = async (file) => {
    const xml = await zip.file(file).async("string");
    return parser.parseFromString(xml, "text/xml");
  };

  const doc = await parseXML("word/document.xml");
  const styles = await parseXML("word/styles.xml");
  const rels = await parseXML("word/_rels/document.xml.rels");

  const body = doc.getElementsByTagName("w:body")[0];

  const elements = [];

  for (let i = 0; i < body.childNodes.length; i++) {
    const node = body.childNodes[i];

    if (node.nodeType === 1) {
      elements.push(node);
    }
  }

  console.log("\n========== FIRST THREE ELEMENTS ==========");

  const getText = (element) =>
    Array.from(element.getElementsByTagName("w:t"))
      .map((node) => node.textContent)
      .join("");

  elements.slice(0, 3).forEach((element, index) => {
    console.log(`\nELEMENT ${index + 1}`);
    console.log("Type:", element.localName);
    console.log("Text:", getText(element));

    if (element.localName !== "p") return;

    const runs = element.getElementsByTagName("w:r");

    console.log("Run count:", runs.length);

    Array.from(runs).forEach((run, runIndex) => {
      const text = getText(run);
      const fonts = run.getElementsByTagName("w:rFonts")[0];
      const size = run.getElementsByTagName("w:sz")[0];
      const bold = run.getElementsByTagName("w:b")[0];

      console.log(`Run ${runIndex + 1}:`, {
        text,
        font: fonts?.getAttribute("w:ascii") || null,
        size: size?.getAttribute("w:val") || null,
        bold: bold ? bold.getAttribute("w:val") !== "0" : false,
      });
    });

    const drawings = element.getElementsByTagName("w:drawing");

    for (let i = 0; i < drawings.length; i++) {
      const drawing = drawings[i];

      console.log("Drawing:", {
        inline: drawing.getElementsByTagName("wp:inline").length > 0,
        floating: drawing.getElementsByTagName("wp:anchor").length > 0,
      });

      const blip = drawing.getElementsByTagName("a:blip")[0];
      const extent = drawing.getElementsByTagName("wp:extent")[0];

      console.log("Image relationship:", blip?.getAttribute("r:embed"));
      console.log("Image dimensions:", {
        width: extent?.getAttribute("cx"),
        height: extent?.getAttribute("cy"),
      });
    }

    const tabs = element.getElementsByTagName("w:tab");
    console.log("Tab count:", tabs.length);

    const borders = element.getElementsByTagName("w:pBdr");
    console.log("Paragraph border:", borders.length > 0);
  });

  console.log("\n========== IMAGE RELATIONSHIPS ==========");

  const relationships = rels.getElementsByTagName("Relationship");

  Array.from(relationships).forEach((rel) => {
    if (rel.getAttribute("Type").includes("/image")) {
      console.log({
        id: rel.getAttribute("Id"),
        target: rel.getAttribute("Target"),
      });
    }
  });

  console.log("\n========== HEADING2 STYLE ==========");

  const styleNodes = styles.getElementsByTagName("w:style");

  for (let i = 0; i < styleNodes.length; i++) {
    const style = styleNodes[i];

    if (style.getAttribute("w:styleId") === "Heading2") {
      console.log(style.toString());
    }
  }

  console.log("\n========== SECTION PROPERTIES ==========");

  const sectionProperties = body.getElementsByTagName("w:sectPr");

  console.log("Section property count:", sectionProperties.length);

  console.log("\nInspection complete!");
};

inspect().catch((error) => {
  console.error("Inspection failed:", error);
});

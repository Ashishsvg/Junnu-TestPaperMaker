const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

const inspectAndReplace = async () => {
  const templatePath = path.join(
    __dirname,
    "templates",
    "school-template.docx",
  );

  const outputPath = path.join(
    __dirname,
    "test-output",
    "template-replacement-test.docx",
  );

  const zip = await JSZip.loadAsync(fs.readFileSync(templatePath));

  const xml = await zip.file("word/document.xml").async("string");

  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "text/xml");

  const body = doc.getElementsByTagName("w:body")[0];

  // Keep the first three elements and final section properties.
  const elements = [];

  for (let i = 0; i < body.childNodes.length; i++) {
    const node = body.childNodes[i];

    if (node.nodeType === 1) {
      elements.push(node);
    }
  }

  const sectionProperties = elements[elements.length - 1];

  if (sectionProperties.localName !== "sectPr") {
    throw new Error("Could not find final section properties.");
  }

  // Remove all question-paper content after the first three elements.
  elements.slice(3, -1).forEach((element) => {
    body.removeChild(element);
  });

  // Create a new Word paragraph.
  const paragraph = doc.createElementNS(W_NS, "w:p");

  const run = doc.createElementNS(W_NS, "w:r");
  const runProperties = doc.createElementNS(W_NS, "w:rPr");

  // 28 half-points = 14 pt.
  const fontSize = doc.createElementNS(W_NS, "w:sz");
  fontSize.setAttribute("w:val", "28");

  const complexFontSize = doc.createElementNS(W_NS, "w:szCs");
  complexFontSize.setAttribute("w:val", "28");

  runProperties.appendChild(fontSize);
  runProperties.appendChild(complexFontSize);

  const text = doc.createElementNS(W_NS, "w:t");
  text.appendChild(
    doc.createTextNode("Q.1 A) Do as directed: (Any four) — 8 Marks"),
  );

  run.appendChild(runProperties);
  run.appendChild(text);
  paragraph.appendChild(run);

  // Insert the sample paragraph before section properties.
  body.insertBefore(paragraph, sectionProperties);

  // Serialize updated XML and replace it inside the original DOCX.
  const serializer = new XMLSerializer();
  const updatedXml = serializer.serializeToString(doc);

  zip.file("word/document.xml", updatedXml);

  const outputBuffer = await zip.generateAsync({
    type: "nodebuffer",
  });

  fs.mkdirSync(path.dirname(outputPath), {
    recursive: true,
  });

  fs.writeFileSync(outputPath, outputBuffer);

  console.log("TEMPLATE REPLACEMENT SUCCESSFUL!");
  console.log("Original first three elements preserved.");
  console.log("Question content replaced with sample paragraph.");
  console.log("Section properties preserved.");
  console.log("Output:", outputPath);
};

inspectAndReplace().catch((error) => {
  console.error("Replacement failed:", error);
});

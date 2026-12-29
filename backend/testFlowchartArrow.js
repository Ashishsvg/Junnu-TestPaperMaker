const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const {
  createFlowchartBox,
  createFlowchartArrow,
} = require("./services/flowchartRenderer");

const test = async () => {
  const templatePath = path.join(
    __dirname,
    "templates",
    "school-template.docx",
  );

  const outputPath = path.join(
    __dirname,
    "test-output",
    "flowchart-arrow-test.docx",
  );

  const zip = await JSZip.loadAsync(fs.readFileSync(templatePath));

  const xml = await zip.file("word/document.xml").async("string");

  const doc = new DOMParser().parseFromString(xml, "text/xml");

  const body = doc.getElementsByTagName("w:body")[0];

  const elements = [];

  for (let i = 0; i < body.childNodes.length; i++) {
    if (body.childNodes[i].nodeType === 1) {
      elements.push(body.childNodes[i]);
    }
  }

  const sectionProperties = elements[elements.length - 1];

  elements.slice(3, -1).forEach((element) => {
    body.removeChild(element);
  });

  const firstBox = createFlowchartBox(doc, "Start");
  const arrow = createFlowchartArrow(doc, { direction: "down" });
  const secondBox = createFlowchartBox(doc, "End", { id: 2 });

  body.insertBefore(firstBox, sectionProperties);
  body.insertBefore(arrow, sectionProperties);
  body.insertBefore(secondBox, sectionProperties);

  zip.file("word/document.xml", new XMLSerializer().serializeToString(doc));

  const outputBuffer = await zip.generateAsync({
    type: "nodebuffer",
  });

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, outputBuffer);

  console.log("Flowchart arrow test generated!");
  console.log("Output:", outputPath);
};

test().catch(console.error);

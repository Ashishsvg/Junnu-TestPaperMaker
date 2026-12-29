const fs = require("fs");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const createFlowchartConnector = require("./services/flowchartConnector");

async function test() {
  const templatePath = "./templates/school-template.docx";
  const outputPath = "./test-output/flowchart-connector-test.docx";

  const buffer = fs.readFileSync(templatePath);
  const zip = await JSZip.loadAsync(buffer);

  const xml = await zip.file("word/document.xml").async("string");

  const doc = new DOMParser().parseFromString(xml, "text/xml");
  const body = doc.getElementsByTagName("w:body")[0];

  const paragraphs = [];

  for (let i = 0; i < 3; i++) {
    paragraphs.push(body.childNodes[i]);
  }

  const sectionProperties = body.getElementsByTagName("w:sectPr")[0];

  while (body.firstChild) {
    body.removeChild(body.firstChild);
  }

  paragraphs.forEach((paragraph) => body.appendChild(paragraph));

  const connector = createFlowchartConnector(doc, {
    width: 300000,
    height: 200000,
  });

  body.appendChild(connector);
  body.appendChild(sectionProperties);

  const updatedXml = new XMLSerializer().serializeToString(doc);

  zip.file("word/document.xml", updatedXml);

  const output = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
  });

  fs.writeFileSync(outputPath, output);

  console.log("Connector test generated:", outputPath);
}

test().catch(console.error);

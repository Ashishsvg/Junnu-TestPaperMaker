const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const createFlowchartTable = require("./services/flowchartTableRenderer");

async function testFlowchart() {
  const templatePath = path.join(
    __dirname,
    "templates",
    "school-template.docx",
  );

  const outputPath = path.join(
    __dirname,
    "test-output",
    "flowchart-table-test.docx",
  );

  const zip = await JSZip.loadAsync(fs.readFileSync(templatePath));

  const xml = await zip.file("word/document.xml").async("string");

  const doc = new DOMParser().parseFromString(xml, "text/xml");

  const body = doc.getElementsByTagName("w:body")[0];

  const elements = Array.from(body.childNodes).filter(
    (node) => node.nodeType === 1,
  );

  const sectionProperties = elements[elements.length - 1];

  // Preserve the original logo and school header.
  // Remove the existing question content.
  elements.slice(3, -1).forEach((element) => {
    body.removeChild(element);
  });

  const flowchart = createFlowchartTable(doc, [
    {
      text: "Main Process",
      children: [
        {
          text: "Option A",
          children: [{ text: "Result A1", children: [] }],
        },
      ],
    },
  ]);

  body.insertBefore(flowchart, sectionProperties);

  const updatedXml = new XMLSerializer().serializeToString(doc);

  zip.file("word/document.xml", updatedXml);

  const output = await zip.generateAsync({ type: "nodebuffer" });

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, output);

  console.log("FLOWCHART TEST GENERATED!");
  console.log(outputPath);
}

testFlowchart().catch(console.error);

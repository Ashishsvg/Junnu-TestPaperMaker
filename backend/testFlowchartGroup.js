const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const calculateFlowchartLayout = require("./services/flowchartLayout");
const renderFlowchartGroup = require("./services/flowchartGroupRenderer");

const test = async () => {
  const templatePath = path.join(
    __dirname,
    "templates",
    "school-template.docx",
  );

  const outputPath = path.join(
    __dirname,
    "test-output",
    "flowchart-group-test.docx",
  );

  const roots = [
    {
      text: "Main Process",
      children: [
        {
          text: "Option A",
          children: [
            { text: "Result A1", children: [] },
            { text: "Result A2", children: [] },
          ],
        },
        {
          text: "Option B",
          children: [{ text: "Result B1", children: [] }],
        },
      ],
    },
  ];

  const layout = calculateFlowchartLayout(roots);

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

  const diagram = renderFlowchartGroup(doc, layout);

  body.insertBefore(diagram, sectionProperties);

  zip.file("word/document.xml", new XMLSerializer().serializeToString(doc));

  const outputBuffer = await zip.generateAsync({
    type: "nodebuffer",
  });

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  fs.writeFileSync(outputPath, outputBuffer);

  console.log("Grouped flowchart generated!");
  console.log("Nodes:", layout.nodes.length);
  console.log("Connections:", layout.connections.length);
  console.log("Output:", outputPath);
};

test().catch(console.error);

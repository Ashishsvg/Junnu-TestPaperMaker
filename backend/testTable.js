const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const { createTable } = require("./utils/xmlUtils");

const test = async () => {
  const templatePath = path.join(
    __dirname,
    "templates",
    "school-template.docx",
  );

  const outputPath = path.join(__dirname, "test-output", "table-test.docx");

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

  const rows = [
    ["Name", "Age", "City"],
    ["Rahul", "20", "Pune"],
    ["Priya", "21", "Mumbai"],
    ["Amit", "22", "Nashik"],
  ];

  const table = createTable(doc, rows);

  body.insertBefore(table, sectionProperties);

  zip.file("word/document.xml", new XMLSerializer().serializeToString(doc));

  const outputBuffer = await zip.generateAsync({
    type: "nodebuffer",
  });

  fs.mkdirSync(path.dirname(outputPath), {
    recursive: true,
  });

  fs.writeFileSync(outputPath, outputBuffer);

  console.log("Word table generated successfully!");
  console.log("Output:", outputPath);
};

test().catch(console.error);

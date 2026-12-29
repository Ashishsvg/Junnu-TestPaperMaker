const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const { createMarksParagraph } = require("./utils/xmlUtils");

const test = async () => {
  const templatePath = path.join(
    __dirname,
    "templates",
    "school-template.docx",
  );

  const outputPath = path.join(
    __dirname,
    "test-output",
    "marks-alignment-test.docx",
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

  // Remove old question content, preserving header and page setup.
  elements.slice(3, -1).forEach((element) => {
    body.removeChild(element);
  });

  const questions = [
    ["Q.1 A) Do as directed: (Any four)", 8],
    ["Q.2 Read the following passage carefully", 10],
    ["Q.3 Write a letter to your friend", 5],
  ];

  questions.forEach(([text, marks]) => {
    const paragraph = createMarksParagraph(doc, text, marks, {
      spacingBefore: 100,
      spacingAfter: 100,
    });

    body.insertBefore(paragraph, sectionProperties);
  });

  const updatedXml = new XMLSerializer().serializeToString(doc);

  zip.file("word/document.xml", updatedXml);

  const outputBuffer = await zip.generateAsync({
    type: "nodebuffer",
  });

  fs.mkdirSync(path.dirname(outputPath), {
    recursive: true,
  });

  fs.writeFileSync(outputPath, outputBuffer);

  console.log("Marks alignment test generated!");
  console.log("Output:", outputPath);
};

test().catch(console.error);

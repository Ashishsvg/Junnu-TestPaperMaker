const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const { createParagraph, createRun } = require("./utils/xmlUtils");

const test = async () => {
  const templatePath = path.join(
    __dirname,
    "templates",
    "school-template.docx",
  );

  const outputPath = path.join(__dirname, "test-output", "hierarchy-test.docx");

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

  const questions = [
    { text: "Q.1 A) Do as directed", level: 0, bold: true },
    { text: "1. Pick out the Present Participle", level: 1 },
    { text: "(i) Identify the verb", level: 2 },
    { text: "(a) Explain your answer", level: 3 },
  ];

  questions.forEach((question) => {
    const paragraph = createParagraph(doc, {
      indentLevel: question.level,
      spacingBefore: 80,
      spacingAfter: 80,
    });

    paragraph.appendChild(
      createRun(doc, question.text, {
        bold: question.bold || false,
      }),
    );

    body.insertBefore(paragraph, sectionProperties);
  });

  zip.file("word/document.xml", new XMLSerializer().serializeToString(doc));

  const outputBuffer = await zip.generateAsync({
    type: "nodebuffer",
  });

  fs.mkdirSync(path.dirname(outputPath), {
    recursive: true,
  });

  fs.writeFileSync(outputPath, outputBuffer);

  console.log("Hierarchy test generated!");
  console.log("Output:", outputPath);
};

test().catch(console.error);

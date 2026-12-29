const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const { createRichParagraph } = require("./utils/xmlUtils");

const test = async () => {
  const templatePath = path.join(
    __dirname,
    "templates",
    "school-template.docx",
  );

  const outputPath = path.join(
    __dirname,
    "test-output",
    "rich-formatting-test.docx",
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

  const paragraph = createRichParagraph(doc, [
    { text: "Read the following " },
    { text: "passage", bold: true },
    { text: " carefully and answer the " },
    { text: "questions", bold: true, underline: true },
    { text: "." },
  ]);

  body.insertBefore(paragraph, sectionProperties);

  zip.file("word/document.xml", new XMLSerializer().serializeToString(doc));

  const outputBuffer = await zip.generateAsync({
    type: "nodebuffer",
  });

  fs.mkdirSync(path.dirname(outputPath), {
    recursive: true,
  });

  fs.writeFileSync(outputPath, outputBuffer);

  console.log("Rich formatting test generated!");
  console.log("Output:", outputPath);
};

test().catch(console.error);

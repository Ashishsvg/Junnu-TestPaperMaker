const { DOMImplementation, XMLSerializer } = require("@xmldom/xmldom");

const { createRichParagraph } = require("./utils/xmlUtils");

const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

const implementation = new DOMImplementation();

const doc = implementation.createDocument(W_NS, "w:document", null);

const paragraph = createRichParagraph(doc, [
  { text: "Read the following " },
  { text: "passage", bold: true },
  { text: " carefully and answer the " },
  { text: "questions", bold: true, underline: true },
  { text: "." },
]);

doc.documentElement.appendChild(paragraph);

console.log(new XMLSerializer().serializeToString(doc));

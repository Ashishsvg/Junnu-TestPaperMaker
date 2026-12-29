const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const { DOMParser, XMLSerializer } = require("@xmldom/xmldom");

const {
  createParagraph,
  createRun,
  createRichParagraph,
  createMarksParagraph,
  createTable,
} = require("../utils/xmlUtils");

const createFlowchartTable = require("./flowchartTableRenderer");

// Always insert generated content before Word section properties.
const addParagraph = (body, paragraph) => {
  const sectionProperties = Array.from(body.childNodes).find(
    (node) => node.nodeType === 1 && node.localName === "sectPr",
  );

  body.insertBefore(paragraph, sectionProperties || null);
};

// Add ordinary text.
const addText = (body, text, options = {}) => {
  if (!text) return;

  const paragraph = createParagraph(body.ownerDocument, options);

  paragraph.appendChild(
    createRun(body.ownerDocument, text, {
      bold: options.bold || false,
    }),
  );

  addParagraph(body, paragraph);
};

// Render paragraphs, tables, flowcharts and lists.
const renderContentBlock = (body, block) => {
  const doc = body.ownerDocument;

  switch (block.type) {
    case "paragraph": {
      if (!block.text) return;

      const paragraph = createRichParagraph(doc, [{ text: block.text }], {
        alignment: "both",
        spacingAfter: 120,
      });

      addParagraph(body, paragraph);
      break;
    }

    case "table": {
      if (block.rows?.length) {
        addParagraph(body, createTable(doc, block.rows));
      }
      break;
    }

    case "flowchart": {
      if (block.roots?.length) {
        if (block.title) {
          addText(body, block.title, {
            alignment: "center",
            bold: true,
            spacingBefore: 120,
            spacingAfter: 120,
          });
        }

        addParagraph(body, createFlowchartTable(doc, block.roots));
      }
      break;
    }

    case "list": {
      (block.items || []).forEach((item) => {
        addText(body, item, {
          alignment: "left",
          spacingAfter: 60,
        });
      });
      break;
    }

    default:
      break;
  }
};

// Remove bold formatting from only the question label.
// Keep the marks bold.
const makeQuestionLabelNormal = (paragraph) => {
  const runs = paragraph.getElementsByTagName("w:r");

  if (runs.length === 0) return;

  const firstRun = runs[0];
  const properties = firstRun.getElementsByTagName("w:rPr")[0];

  if (!properties) return;

  const boldElements = properties.getElementsByTagName("w:b");

  while (boldElements.length > 0) {
    boldElements[0].parentNode.removeChild(boldElements[0]);
  }
};
const isActivityHeading = (item) => {
  const value = `${item.number || ""} ${item.heading || ""}`.trim();

  return /^(A\d+|B\d+|C\d+)\b/i.test(value);
};

// Recursive question renderer.
const renderQuestion = (
  body,
  item,
  isMainQuestion = false,
  parentHasMarks = false,
) => {
  const doc = body.ownerDocument;

  const children = item.children || [];
  const hasChildren = children.length > 0;

  const heading = (item.heading || "").trim();
  const text = (item.text || "").trim();

  const number = item.number ? `${item.number} ` : "";

  const label = `${number}${heading || text}`.trim();

  const hasContent = (item.content || []).length > 0;

  const shouldBeBold =
    ["main_question", "activity_heading", "content_heading"].includes(
      item.formatRole,
    ) ||
    hasChildren ||
    hasContent;
  const marks = item.marks?.value;

  const hasMarks = marks !== null && marks !== undefined;

  // A parent with marks passes that responsibility to its children.
  // A child that has its own nested group can display its own marks.
  const showMarks = hasMarks && (!parentHasMarks || hasChildren);

  if (label) {
    if (showMarks) {
      const paragraph = createMarksParagraph(doc, label, marks, {
        spacingBefore: 120,
        spacingAfter: 80,
      });

      // Ordinary nested questions are not bold.
      if (!shouldBeBold) {
        makeQuestionLabelNormal(paragraph);
      }

      addParagraph(body, paragraph);
    } else {
      const paragraph = createRichParagraph(
        doc,
        [{ text: label, bold: shouldBeBold }],
        {
          alignment: "left",
          spacingBefore: 120,
          spacingAfter: 80,
        },
      );

      addParagraph(body, paragraph);
    }
  }

  // If heading and text are different, render both.
  if (heading && text && heading !== text) {
    addText(body, text, {
      alignment: "both",
      spacingAfter: 100,
    });
  }

  // Render additional content belonging to this question.
  (item.content || []).forEach((block) => {
    renderContentBlock(body, block);
  });

  // Render nested questions.
  children.forEach((child, index) => {
    if (item.childRelation === "choose_one" && index > 0) {
      const orParagraph = createRichParagraph(
        doc,
        [{ text: "OR", bold: true }],
        {
          alignment: "center",
          spacingBefore: 100,
          spacingAfter: 100,
        },
      );

      addParagraph(body, orParagraph);
    }
    renderQuestion(body, child, false, showMarks);
  });
};

// Main DOCX generator.
const generateDocument = async (questionPaper, templatePath, outputPath) => {
  if (!questionPaper || !Array.isArray(questionPaper.sections)) {
    throw new Error("Invalid question paper data.");
  }

  if (!fs.existsSync(templatePath)) {
    throw new Error("School template file not found.");
  }

  const zip = await JSZip.loadAsync(fs.readFileSync(templatePath));

  const documentFile = zip.file("word/document.xml");

  if (!documentFile) {
    throw new Error("Template document.xml not found.");
  }

  const xml = await documentFile.async("string");

  const doc = new DOMParser().parseFromString(xml, "text/xml");

  const body = doc.getElementsByTagName("w:body")[0];

  if (!body) {
    throw new Error("Word document body not found.");
  }

  const elements = Array.from(body.childNodes).filter(
    (node) => node.nodeType === 1,
  );

  const sectionProperties = elements.find(
    (element) => element.localName === "sectPr",
  );

  if (!sectionProperties) {
    throw new Error("Template section properties not found.");
  }

  // Preserve the first three original template elements:
  // logo, school details and divider.
  // Remove only existing question-paper content.
  elements.slice(3).forEach((element) => {
    if (element !== sectionProperties) {
      body.removeChild(element);
    }
  });

  // Generate sections in their original order.
  questionPaper.sections.forEach((section) => {
    if (section.heading) {
      const heading = createRichParagraph(
        doc,
        [{ text: section.heading, bold: true }],
        {
          alignment: "center",
          spacingBefore: 200,
          spacingAfter: 160,
          keepNext: true,
        },
      );

      addParagraph(body, heading);
    }

    (section.items || []).forEach((item) => {
      renderQuestion(body, item, true, false);
    });
  });

  // Serialize updated Word XML.
  const updatedXml = new XMLSerializer().serializeToString(doc);

  zip.file("word/document.xml", updatedXml);

  const outputBuffer = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
  });

  fs.mkdirSync(path.dirname(outputPath), {
    recursive: true,
  });

  fs.writeFileSync(outputPath, outputBuffer);

  return outputPath;
};

module.exports = generateDocument;

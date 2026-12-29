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

const PAGE_WIDTH = 10224;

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

// Create a borderless Word table for MCQ options.
const createMcqTable = (doc, options, columnCount) => {
  const table = doc.createElementNS(
    "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    "w:tbl",
  );

  const ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

  const properties = doc.createElementNS(ns, "w:tblPr");

  const width = doc.createElementNS(ns, "w:tblW");
  width.setAttribute("w:w", String(PAGE_WIDTH));
  width.setAttribute("w:type", "dxa");
  properties.appendChild(width);

  const borders = doc.createElementNS(ns, "w:tblBorders");

  ["top", "left", "bottom", "right", "insideH", "insideV"].forEach((side) => {
    const border = doc.createElementNS(ns, `w:${side}`);
    border.setAttribute("w:val", "nil");
    borders.appendChild(border);
  });

  properties.appendChild(borders);

  const layout = doc.createElementNS(ns, "w:tblLayout");
  layout.setAttribute("w:type", "fixed");
  properties.appendChild(layout);

  table.appendChild(properties);

  const columnWidth = Math.floor(PAGE_WIDTH / columnCount);

  const grid = doc.createElementNS(ns, "w:tblGrid");

  for (let i = 0; i < columnCount; i++) {
    const column = doc.createElementNS(ns, "w:gridCol");
    column.setAttribute("w:w", String(columnWidth));
    grid.appendChild(column);
  }

  table.appendChild(grid);

  // Add options row by row.
  for (let i = 0; i < options.length; i += columnCount) {
    const row = doc.createElementNS(ns, "w:tr");

    for (let j = 0; j < columnCount; j++) {
      const option = options[i + j];

      const cell = doc.createElementNS(ns, "w:tc");

      const cellProperties = doc.createElementNS(ns, "w:tcPr");

      const cellWidth = doc.createElementNS(ns, "w:tcW");
      cellWidth.setAttribute("w:w", String(columnWidth));
      cellWidth.setAttribute("w:type", "dxa");

      cellProperties.appendChild(cellWidth);

      if (!option) {
        const span = doc.createElementNS(ns, "w:gridSpan");
        span.setAttribute("w:val", "1");
        cellProperties.appendChild(span);
      }

      cell.appendChild(cellProperties);

      const paragraph = createParagraph(doc, {
        alignment: option ? "left" : "center",
        spacingBefore: 40,
        spacingAfter: 40,
      });

      if (option) {
        const label = option.label || "";
        const text = option.text || "";

        paragraph.appendChild(createRun(doc, `${label} ${text}`.trim()));
      }

      cell.appendChild(paragraph);
      row.appendChild(cell);
    }

    table.appendChild(row);
  }

  return table;
};

// Decide whether four options comfortably fit on one line.
const getMcqColumnCount = (options) => {
  if (options.length < 4) {
    return 2;
  }

  const longestOption = Math.max(
    ...options.map((option) => {
      return `${option.label || ""} ${option.text || ""}`.trim().length;
    }),
  );

  return longestOption <= 18 ? 4 : 2;
};

// Render MCQ options.
const renderMcq = (body, block) => {
  const options = block.options || [];

  if (!options.length) return;

  const doc = body.ownerDocument;

  const columnCount = getMcqColumnCount(options);

  // An odd number of options leaves one final option.
  // Center it rather than dropping or merging its content.
  if (options.length % 2 !== 0) {
    const regularOptions = options.slice(0, -1);

    if (regularOptions.length > 0) {
      addParagraph(body, createMcqTable(doc, regularOptions, columnCount));
    }

    const lastOption = options[options.length - 1];

    const paragraph = createRichParagraph(
      doc,
      [
        {
          text: `${lastOption.label || ""} ${lastOption.text || ""}`.trim(),
        },
      ],
      {
        alignment: "center",
        spacingBefore: 40,
        spacingAfter: 40,
      },
    );

    addParagraph(body, paragraph);

    return;
  }

  addParagraph(body, createMcqTable(doc, options, columnCount));
};

// Render paragraphs, tables, flowcharts, lists and MCQs.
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

    case "mcq": {
      renderMcq(body, block);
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

const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

// Create a Word text element.
const createText = (doc, value) => {
  const text = doc.createElementNS(W_NS, "w:t");

  text.appendChild(doc.createTextNode(String(value ?? "")));

  // Preserve leading, trailing and repeated spaces.
  text.setAttribute("xml:space", "preserve");

  return text;
};

// Create a Word text run.
const createRun = (doc, value, options = {}) => {
  const {
    bold = false,
    italic = false,
    underline = false,
    fontSize = 28,
  } = options;

  const run = doc.createElementNS(W_NS, "w:r");

  const runProperties = doc.createElementNS(W_NS, "w:rPr");

  // Font size: 28 half-points = 14 pt.
  const size = doc.createElementNS(W_NS, "w:sz");
  size.setAttribute("w:val", String(fontSize));

  const complexSize = doc.createElementNS(W_NS, "w:szCs");
  complexSize.setAttribute("w:val", String(fontSize));

  runProperties.appendChild(size);
  runProperties.appendChild(complexSize);

  if (bold) {
    runProperties.appendChild(doc.createElementNS(W_NS, "w:b"));
  }

  if (italic) {
    runProperties.appendChild(doc.createElementNS(W_NS, "w:i"));
  }

  if (underline) {
    const underlineElement = doc.createElementNS(W_NS, "w:u");

    underlineElement.setAttribute("w:val", "single");

    runProperties.appendChild(underlineElement);
  }

  run.appendChild(runProperties);
  run.appendChild(createText(doc, value));

  return run;
};

// Create a Word paragraph.
const createParagraph = (doc, options = {}) => {
  const {
    alignment = "left",
    spacingBefore = 0,
    spacingAfter = 0,
    keepNext = false,
  } = options;

  const paragraph = doc.createElementNS(W_NS, "w:p");

  const paragraphProperties = doc.createElementNS(W_NS, "w:pPr");

  // Paragraph alignment.
  const justification = doc.createElementNS(W_NS, "w:jc");

  justification.setAttribute("w:val", alignment);

  paragraphProperties.appendChild(justification);

  // Paragraph spacing.
  const spacing = doc.createElementNS(W_NS, "w:spacing");

  spacing.setAttribute("w:before", String(spacingBefore));
  spacing.setAttribute("w:after", String(spacingAfter));
  // Apply indentation based on question hierarchy.

  paragraphProperties.appendChild(spacing);

  if (keepNext) {
    paragraphProperties.appendChild(doc.createElementNS(W_NS, "w:keepNext"));
  }

  paragraph.appendChild(paragraphProperties);

  return paragraph;
};

const addRightTabStop = (doc, paragraph, position = 10224) => {
  const paragraphProperties = paragraph.getElementsByTagName("w:pPr")[0];

  const tabStops = doc.createElementNS(W_NS, "w:tabs");

  const tab = doc.createElementNS(W_NS, "w:tab");

  tab.setAttribute("w:val", "right");
  tab.setAttribute("w:pos", String(position));

  tabStops.appendChild(tab);

  paragraphProperties.appendChild(tabStops);
};

// Create a paragraph with question text and right-aligned marks.

const createMarksParagraph = (doc, questionText, marks, options = {}) => {
  const ns = W_NS;

  const table = doc.createElementNS(ns, "w:tbl");

  // Table properties
  const tableProperties = doc.createElementNS(ns, "w:tblPr");

  const tableWidth = doc.createElementNS(ns, "w:tblW");
  tableWidth.setAttribute("w:w", "10224");
  tableWidth.setAttribute("w:type", "dxa");

  tableProperties.appendChild(tableWidth);

  // Fixed column layout
  const layout = doc.createElementNS(ns, "w:tblLayout");
  layout.setAttribute("w:type", "fixed");
  tableProperties.appendChild(layout);

  // Remove all visible borders
  const borders = doc.createElementNS(ns, "w:tblBorders");

  ["top", "left", "bottom", "right", "insideH", "insideV"].forEach((side) => {
    const border = doc.createElementNS(ns, `w:${side}`);
    border.setAttribute("w:val", "nil");
    borders.appendChild(border);
  });

  tableProperties.appendChild(borders);
  table.appendChild(tableProperties);

  // Define column widths
  const grid = doc.createElementNS(ns, "w:tblGrid");

  const questionWidth = 8800;
  const marksWidth = 1424;

  [questionWidth, marksWidth].forEach((width) => {
    const column = doc.createElementNS(ns, "w:gridCol");
    column.setAttribute("w:w", String(width));
    grid.appendChild(column);
  });

  table.appendChild(grid);

  // Create the row
  const row = doc.createElementNS(ns, "w:tr");

  // Question cell
  const questionCell = doc.createElementNS(ns, "w:tc");
  const questionCellProperties = doc.createElementNS(ns, "w:tcPr");

  const questionCellWidth = doc.createElementNS(ns, "w:tcW");
  questionCellWidth.setAttribute("w:w", String(questionWidth));
  questionCellWidth.setAttribute("w:type", "dxa");

  questionCellProperties.appendChild(questionCellWidth);
  questionCell.appendChild(questionCellProperties);

  const questionParagraph = createParagraph(doc, {
    ...options,
    alignment: "left",
  });

  questionParagraph.appendChild(createRun(doc, questionText, { bold: true }));

  questionCell.appendChild(questionParagraph);

  // Marks cell
  const marksCell = doc.createElementNS(ns, "w:tc");
  const marksCellProperties = doc.createElementNS(ns, "w:tcPr");

  const marksCellWidth = doc.createElementNS(ns, "w:tcW");
  marksCellWidth.setAttribute("w:w", String(marksWidth));
  marksCellWidth.setAttribute("w:type", "dxa");

  marksCellProperties.appendChild(marksCellWidth);
  marksCell.appendChild(marksCellProperties);

  const marksParagraph = createParagraph(doc, {
    ...options,
    alignment: "right",
  });

  marksParagraph.appendChild(createRun(doc, `${marks} Marks`, { bold: true }));

  marksCell.appendChild(marksParagraph);

  row.appendChild(questionCell);
  row.appendChild(marksCell);

  table.appendChild(row);

  return table;
};

const createRichParagraph = (doc, segments, options = {}) => {
  const paragraph = createParagraph(doc, options);

  segments.forEach((segment) => {
    paragraph.appendChild(
      createRun(doc, segment.text, {
        bold: segment.bold || false,
        italic: segment.italic || false,
        underline: segment.underline || false,
      }),
    );
  });

  return paragraph;
};

const createTable = (doc, rows) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("Table must contain at least one row.");
  }

  const columnCount = Math.max(...rows.map((row) => row.length));

  if (columnCount === 0) {
    throw new Error("Table must contain at least one column.");
  }

  const table = doc.createElementNS(W_NS, "w:tbl");

  // Table properties
  const tableProperties = doc.createElementNS(W_NS, "w:tblPr");

  const tableWidth = doc.createElementNS(W_NS, "w:tblW");
  tableWidth.setAttribute("w:w", "0");
  tableWidth.setAttribute("w:type", "auto");

  tableProperties.appendChild(tableWidth);

  // Table borders
  const borders = doc.createElementNS(W_NS, "w:tblBorders");

  ["top", "left", "bottom", "right", "insideH", "insideV"].forEach((side) => {
    const border = doc.createElementNS(W_NS, `w:${side}`);

    border.setAttribute("w:val", "single");
    border.setAttribute("w:sz", "4");
    border.setAttribute("w:space", "0");
    border.setAttribute("w:color", "000000");

    borders.appendChild(border);
  });

  tableProperties.appendChild(borders);
  table.appendChild(tableProperties);

  // Define equal-width columns.
  const tableGrid = doc.createElementNS(W_NS, "w:tblGrid");
  const columnWidth = Math.floor(10224 / columnCount);

  for (let i = 0; i < columnCount; i++) {
    const gridColumn = doc.createElementNS(W_NS, "w:gridCol");
    gridColumn.setAttribute("w:w", String(columnWidth));
    tableGrid.appendChild(gridColumn);
  }

  table.appendChild(tableGrid);

  // Create rows and cells.
  rows.forEach((row) => {
    const tableRow = doc.createElementNS(W_NS, "w:tr");

    for (let i = 0; i < columnCount; i++) {
      const cell = doc.createElementNS(W_NS, "w:tc");

      const cellProperties = doc.createElementNS(W_NS, "w:tcPr");

      const cellWidth = doc.createElementNS(W_NS, "w:tcW");
      cellWidth.setAttribute("w:w", String(columnWidth));
      cellWidth.setAttribute("w:type", "dxa");

      cellProperties.appendChild(cellWidth);
      cell.appendChild(cellProperties);

      const paragraph = createParagraph(doc);

      paragraph.appendChild(createRun(doc, row[i] ?? ""));

      cell.appendChild(paragraph);
      tableRow.appendChild(cell);
    }

    table.appendChild(tableRow);
  });

  return table;
};

const createFlowchart = (doc, nodes, options = {}) => {
  const { boxWidth = 5000, direction = "vertical" } = options;

  if (!Array.isArray(nodes) || nodes.length === 0) {
    throw new Error("Flowchart must contain at least one node.");
  }

  if (direction !== "vertical") {
    throw new Error("Currently only vertical flowcharts are supported.");
  }

  const elements = [];

  nodes.forEach((node, index) => {
    const nodeText = typeof node === "string" ? node : (node.text ?? "");

    // Create a one-cell Word table for the box.
    const table = doc.createElementNS(W_NS, "w:tbl");

    const tableProperties = doc.createElementNS(W_NS, "w:tblPr");

    const tableWidth = doc.createElementNS(W_NS, "w:tblW");
    tableWidth.setAttribute("w:w", String(boxWidth));
    tableWidth.setAttribute("w:type", "dxa");
    tableProperties.appendChild(tableWidth);

    const alignment = doc.createElementNS(W_NS, "w:jc");
    alignment.setAttribute("w:val", "center");
    tableProperties.appendChild(alignment);

    const borders = doc.createElementNS(W_NS, "w:tblBorders");

    ["top", "left", "bottom", "right"].forEach((side) => {
      const border = doc.createElementNS(W_NS, `w:${side}`);
      border.setAttribute("w:val", "single");
      border.setAttribute("w:sz", "8");
      border.setAttribute("w:color", "000000");
      borders.appendChild(border);
    });

    tableProperties.appendChild(borders);
    table.appendChild(tableProperties);

    const grid = doc.createElementNS(W_NS, "w:tblGrid");
    const gridColumn = doc.createElementNS(W_NS, "w:gridCol");
    gridColumn.setAttribute("w:w", String(boxWidth));
    grid.appendChild(gridColumn);
    table.appendChild(grid);

    const row = doc.createElementNS(W_NS, "w:tr");
    const cell = doc.createElementNS(W_NS, "w:tc");

    const cellProperties = doc.createElementNS(W_NS, "w:tcPr");
    const cellWidth = doc.createElementNS(W_NS, "w:tcW");
    cellWidth.setAttribute("w:w", String(boxWidth));
    cellWidth.setAttribute("w:type", "dxa");
    cellProperties.appendChild(cellWidth);
    cell.appendChild(cellProperties);

    const paragraph = createParagraph(doc, {
      alignment: "center",
      spacingBefore: 100,
      spacingAfter: 100,
    });

    paragraph.appendChild(createRun(doc, nodeText || "\u00A0"));

    cell.appendChild(paragraph);
    row.appendChild(cell);
    table.appendChild(row);

    elements.push(table);

    // Add a downward arrow between boxes.
    if (index < nodes.length - 1) {
      const arrow = createParagraph(doc, {
        alignment: "center",
        spacingBefore: 0,
        spacingAfter: 0,
      });

      arrow.appendChild(createRun(doc, "↓"));
      elements.push(arrow);
    }
  });

  return elements;
};

module.exports = {
  createText,
  createRun,
  createParagraph,
  createMarksParagraph,
  createRichParagraph,
  createTable,
  createFlowchart,
};

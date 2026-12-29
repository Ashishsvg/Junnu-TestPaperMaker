const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

const createElement = (doc, name) => doc.createElementNS(W_NS, `w:${name}`);

const setW = (element, name, value) => {
  element.setAttributeNS(W_NS, `w:${name}`, String(value));
};

const createRun = (doc, text) => {
  const run = createElement(doc, "r");
  const properties = createElement(doc, "rPr");

  const size = createElement(doc, "sz");
  setW(size, "val", 28);
  properties.appendChild(size);

  const complexSize = createElement(doc, "szCs");
  setW(complexSize, "val", 28);
  properties.appendChild(complexSize);

  run.appendChild(properties);

  const textElement = createElement(doc, "t");
  textElement.setAttribute("xml:space", "preserve");
  textElement.appendChild(doc.createTextNode(String(text ?? "")));

  run.appendChild(textElement);
  return run;
};

const createParagraph = (doc, text, isArrow = false) => {
  const paragraph = createElement(doc, "p");
  const properties = createElement(doc, "pPr");

  const alignment = createElement(doc, "jc");
  setW(alignment, "val", "center");
  properties.appendChild(alignment);

  const spacing = createElement(doc, "spacing");
  setW(spacing, "before", isArrow ? 0 : 80);
  setW(spacing, "after", isArrow ? 0 : 80);
  properties.appendChild(spacing);

  paragraph.appendChild(properties);
  paragraph.appendChild(createRun(doc, text));

  return paragraph;
};

const createCellBorders = (doc) => {
  const borders = createElement(doc, "tcBorders");

  ["top", "left", "bottom", "right"].forEach((side) => {
    const border = createElement(doc, side);
    setW(border, "val", "single");
    setW(border, "sz", 8);
    setW(border, "space", 0);
    setW(border, "color", "404040");
    borders.appendChild(border);
  });

  return borders;
};

const createCell = (doc, text, isArrow = false) => {
  const cell = createElement(doc, "tc");
  const properties = createElement(doc, "tcPr");

  const width = createElement(doc, "tcW");
  setW(width, "w", 4320);
  setW(width, "type", "dxa");
  properties.appendChild(width);

  if (!isArrow) {
    properties.appendChild(createCellBorders(doc));
  }

  const margins = createElement(doc, "tcMar");

  ["top", "left", "bottom", "right"].forEach((side) => {
    const margin = createElement(doc, side);
    setW(margin, "w", side === "left" || side === "right" ? 180 : 40);
    setW(margin, "type", "dxa");
    margins.appendChild(margin);
  });

  properties.appendChild(margins);
  cell.appendChild(properties);
  cell.appendChild(createParagraph(doc, text, isArrow));

  return cell;
};

const createRow = (doc, text, isArrow = false) => {
  const row = createElement(doc, "tr");
  row.appendChild(createCell(doc, text, isArrow));
  return row;
};

const createFlowchartTable = (doc, roots) => {
  if (!Array.isArray(roots) || roots.length === 0) {
    throw new Error("Flowchart requires at least one root node.");
  }

  // First version: vertical flowcharts.
  // Branching support will use the same editable Word-table foundation.
  const table = createElement(doc, "tbl");

  const properties = createElement(doc, "tblPr");

  const tableWidth = createElement(doc, "tblW");
  setW(tableWidth, "w", 4320);
  setW(tableWidth, "type", "dxa");
  properties.appendChild(tableWidth);

  const layout = createElement(doc, "tblLayout");
  setW(layout, "type", "fixed");
  properties.appendChild(layout);

  const borders = createElement(doc, "tblBorders");

  ["top", "left", "bottom", "right", "insideH", "insideV"].forEach((side) => {
    const border = createElement(doc, side);
    setW(border, "val", "nil");
    borders.appendChild(border);
  });

  properties.appendChild(borders);
  table.appendChild(properties);

  const grid = createElement(doc, "tblGrid");
  const column = createElement(doc, "gridCol");
  setW(column, "w", 4320);
  grid.appendChild(column);
  table.appendChild(grid);

  const addNode = (node) => {
    table.appendChild(createRow(doc, node.text || ""));

    const children = node.children || [];

    if (children.length > 0) {
      table.appendChild(createRow(doc, "↓", true));

      children.forEach((child, index) => {
        addNode(child);

        if (index < children.length - 1) {
          table.appendChild(createRow(doc, "↓", true));
        }
      });
    }
  };

  roots.forEach((root, index) => {
    addNode(root);

    if (index < roots.length - 1) {
      table.appendChild(createRow(doc, "↓", true));
    }
  });

  return table;
};

module.exports = createFlowchartTable;

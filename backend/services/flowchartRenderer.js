const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const WP_NS =
  "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing";
const A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main";
const WPS_NS =
  "http://schemas.microsoft.com/office/word/2010/wordprocessingShape";

const createElement = (doc, namespace, name) => {
  return doc.createElementNS(namespace, name);
};

const createFlowchartBox = (doc, text, options = {}) => {
  const {
    width = 1828800, // 2 inches
    height = 548640, // 0.6 inches
    id = 1,
  } = options;

  const paragraph = createElement(doc, W_NS, "w:p");

  const drawing = createElement(doc, W_NS, "w:drawing");

  const inline = createElement(doc, WP_NS, "wp:inline");

  ["distT", "distB", "distL", "distR"].forEach((attribute) => {
    inline.setAttribute(attribute, "0");
  });

  const extent = createElement(doc, WP_NS, "wp:extent");
  extent.setAttribute("cx", String(width));
  extent.setAttribute("cy", String(height));
  inline.appendChild(extent);

  const docProperties = createElement(doc, WP_NS, "wp:docPr");
  docProperties.setAttribute("id", String(id));
  docProperties.setAttribute("name", `Flowchart Box ${id}`);
  inline.appendChild(docProperties);

  const frameProperties = createElement(doc, WP_NS, "wp:cNvGraphicFramePr");
  const locks = createElement(doc, A_NS, "a:graphicFrameLocks");
  locks.setAttribute("noChangeAspect", "1");
  frameProperties.appendChild(locks);
  inline.appendChild(frameProperties);

  const graphic = createElement(doc, A_NS, "a:graphic");
  const graphicData = createElement(doc, A_NS, "a:graphicData");

  graphicData.setAttribute(
    "uri",
    "http://schemas.microsoft.com/office/word/2010/wordprocessingShape",
  );

  const shape = createElement(doc, WPS_NS, "wps:wsp");

  // Shape properties
  const nonVisualProperties = createElement(doc, WPS_NS, "wps:cNvSpPr");
  nonVisualProperties.setAttribute("txBox", "1");
  shape.appendChild(nonVisualProperties);

  const shapeProperties = createElement(doc, WPS_NS, "wps:spPr");

  const transform = createElement(doc, A_NS, "a:xfrm");

  const offset = createElement(doc, A_NS, "a:off");
  offset.setAttribute("x", "0");
  offset.setAttribute("y", "0");

  const shapeExtent = createElement(doc, A_NS, "a:ext");
  shapeExtent.setAttribute("cx", String(width));
  shapeExtent.setAttribute("cy", String(height));

  transform.appendChild(offset);
  transform.appendChild(shapeExtent);
  shapeProperties.appendChild(transform);

  const geometry = createElement(doc, A_NS, "a:prstGeom");
  geometry.setAttribute("prst", "rect");
  geometry.appendChild(createElement(doc, A_NS, "a:avLst"));
  shapeProperties.appendChild(geometry);

  // White background
  const fill = createElement(doc, A_NS, "a:solidFill");
  const fillColor = createElement(doc, A_NS, "a:srgbClr");
  fillColor.setAttribute("val", "FFFFFF");
  fill.appendChild(fillColor);
  shapeProperties.appendChild(fill);

  // Black border
  const line = createElement(doc, A_NS, "a:ln");
  line.setAttribute("w", "12700");

  const lineFill = createElement(doc, A_NS, "a:solidFill");
  const lineColor = createElement(doc, A_NS, "a:srgbClr");
  lineColor.setAttribute("val", "000000");
  lineFill.appendChild(lineColor);
  line.appendChild(lineFill);

  shapeProperties.appendChild(line);
  shape.appendChild(shapeProperties);

  // Editable text inside the shape
  const textBox = createElement(doc, WPS_NS, "wps:txbx");
  const textContent = createElement(doc, W_NS, "w:txbxContent");

  const textParagraph = createElement(doc, W_NS, "w:p");

  const paragraphProperties = createElement(doc, W_NS, "w:pPr");
  const justification = createElement(doc, W_NS, "w:jc");
  justification.setAttribute("w:val", "center");
  paragraphProperties.appendChild(justification);
  textParagraph.appendChild(paragraphProperties);

  const run = createElement(doc, W_NS, "w:r");

  const runProperties = createElement(doc, W_NS, "w:rPr");
  const fontSize = createElement(doc, W_NS, "w:sz");
  fontSize.setAttribute("w:val", "28");
  runProperties.appendChild(fontSize);

  const complexFontSize = createElement(doc, W_NS, "w:szCs");
  complexFontSize.setAttribute("w:val", "28");
  runProperties.appendChild(complexFontSize);

  run.appendChild(runProperties);

  const wordText = createElement(doc, W_NS, "w:t");
  wordText.setAttribute("xml:space", "preserve");
  wordText.appendChild(doc.createTextNode(String(text ?? "")));

  run.appendChild(wordText);
  textParagraph.appendChild(run);
  textContent.appendChild(textParagraph);
  textBox.appendChild(textContent);

  shape.appendChild(textBox);

  // Vertically center the text
  const bodyProperties = createElement(doc, WPS_NS, "wps:bodyPr");
  bodyProperties.setAttribute("vert", "horz");
  bodyProperties.setAttribute("wrap", "square");
  bodyProperties.setAttribute("anchor", "ctr");

  shape.appendChild(bodyProperties);

  graphicData.appendChild(shape);
  graphic.appendChild(graphicData);
  inline.appendChild(graphic);
  drawing.appendChild(inline);
  paragraph.appendChild(drawing);

  return paragraph;
};

const createFlowchartArrow = (doc, options = {}) => {
  const { direction = "down" } = options;

  const arrows = {
    down: "↓",
    right: "→",
    left: "←",
    up: "↑",
  };

  if (!arrows[direction]) {
    throw new Error("Invalid flowchart arrow direction.");
  }

  const paragraph = createElement(doc, W_NS, "w:p");

  const paragraphProperties = createElement(doc, W_NS, "w:pPr");

  const justification = createElement(doc, W_NS, "w:jc");
  justification.setAttribute("w:val", "center");

  paragraphProperties.appendChild(justification);
  paragraph.appendChild(paragraphProperties);

  const run = createElement(doc, W_NS, "w:r");
  const text = createElement(doc, W_NS, "w:t");

  text.appendChild(doc.createTextNode(arrows[direction]));

  run.appendChild(text);
  paragraph.appendChild(run);

  return paragraph;
};

module.exports = {
  createFlowchartBox,
  createFlowchartArrow,
};

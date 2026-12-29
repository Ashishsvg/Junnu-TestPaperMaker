const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const WP_NS =
  "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing";
const A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main";
const WPS_NS =
  "http://schemas.microsoft.com/office/word/2010/wordprocessingShape";
const WPG_NS =
  "http://schemas.microsoft.com/office/word/2010/wordprocessingGroup";

const createElement = (doc, namespace, name) =>
  doc.createElementNS(namespace, name);

const append = (parent, child) => {
  parent.appendChild(child);
  return child;
};

const createShapeProperties = (doc, node, scale) => {
  const properties = createElement(doc, WPS_NS, "wps:spPr");

  const transform = createElement(doc, A_NS, "a:xfrm");

  const offset = createElement(doc, A_NS, "a:off");
  offset.setAttribute("x", String(Math.round(node.x * scale)));
  offset.setAttribute("y", String(Math.round(node.y * scale)));

  const extent = createElement(doc, A_NS, "a:ext");
  extent.setAttribute("cx", String(Math.round(node.width * scale)));
  extent.setAttribute("cy", String(Math.round(node.height * scale)));

  append(transform, offset);
  append(transform, extent);
  append(properties, transform);

  const geometry = createElement(doc, A_NS, "a:prstGeom");
  geometry.setAttribute("prst", "rect");
  append(geometry, createElement(doc, A_NS, "a:avLst"));
  append(properties, geometry);

  const fill = createElement(doc, A_NS, "a:solidFill");
  const fillColor = createElement(doc, A_NS, "a:srgbClr");
  fillColor.setAttribute("val", "FFFFFF");
  append(fill, fillColor);
  append(properties, fill);

  const line = createElement(doc, A_NS, "a:ln");
  line.setAttribute("w", "12700");

  const lineFill = createElement(doc, A_NS, "a:solidFill");
  const lineColor = createElement(doc, A_NS, "a:srgbClr");
  lineColor.setAttribute("val", "000000");

  append(lineFill, lineColor);
  append(line, lineFill);
  append(properties, line);

  return properties;
};

const createWordBox = (doc, node, scale) => {
  const shape = createElement(doc, WPS_NS, "wps:wsp");

  const nonVisual = createElement(doc, WPS_NS, "wps:cNvSpPr");
  nonVisual.setAttribute("txBox", "1");
  append(shape, nonVisual);

  append(shape, createShapeProperties(doc, node, scale));

  const textBox = createElement(doc, WPS_NS, "wps:txbx");
  const content = createElement(doc, W_NS, "w:txbxContent");

  const paragraph = createElement(doc, W_NS, "w:p");
  const paragraphProperties = createElement(doc, W_NS, "w:pPr");

  const justification = createElement(doc, W_NS, "w:jc");
  justification.setAttribute("w:val", "center");
  append(paragraphProperties, justification);
  append(paragraph, paragraphProperties);

  const run = createElement(doc, W_NS, "w:r");
  const runProperties = createElement(doc, W_NS, "w:rPr");

  const size = createElement(doc, W_NS, "w:sz");
  size.setAttribute("w:val", "28");
  append(runProperties, size);

  const complexSize = createElement(doc, W_NS, "w:szCs");
  complexSize.setAttribute("w:val", "28");
  append(runProperties, complexSize);

  append(run, runProperties);

  const text = createElement(doc, W_NS, "w:t");
  text.setAttribute("xml:space", "preserve");
  append(text, doc.createTextNode(node.text || ""));

  append(run, text);
  append(paragraph, run);
  append(content, paragraph);
  append(textBox, content);
  append(shape, textBox);

  const bodyProperties = createElement(doc, WPS_NS, "wps:bodyPr");
  bodyProperties.setAttribute("vert", "horz");
  bodyProperties.setAttribute("wrap", "square");
  bodyProperties.setAttribute("anchor", "ctr");

  append(shape, bodyProperties);

  return shape;
};

const createWordConnector = (doc, parent, child, scale, id) => {
  const shape = createElement(doc, WPS_NS, "wps:wsp");

  // Non-visual shape properties
  const nonVisual = createElement(doc, WPS_NS, "wps:cNvSpPr");
  nonVisual.setAttribute("txBox", "0");

  const shapeProperties = createElement(doc, WPS_NS, "wps:spPr");

  // Calculate connector endpoints
  const startX = (parent.x + parent.width / 2) * scale;
  const startY = (parent.y + parent.height) * scale;

  const endX = (child.x + child.width / 2) * scale;
  const endY = child.y * scale;

  const minX = Math.min(startX, endX);
  const minY = Math.min(startY, endY);

  const width = Math.max(1000, Math.abs(endX - startX));
  const height = Math.max(1000, Math.abs(endY - startY));

  const transform = createElement(doc, A_NS, "a:xfrm");

  if (endX < startX) transform.setAttribute("flipH", "1");
  if (endY < startY) transform.setAttribute("flipV", "1");

  const offset = createElement(doc, A_NS, "a:off");
  offset.setAttribute("x", String(Math.round(minX)));
  offset.setAttribute("y", String(Math.round(minY)));

  const extent = createElement(doc, A_NS, "a:ext");
  extent.setAttribute("cx", String(Math.round(width)));
  extent.setAttribute("cy", String(Math.round(height)));

  append(transform, offset);
  append(transform, extent);
  append(shapeProperties, transform);

  // Straight line geometry
  const geometry = createElement(doc, A_NS, "a:prstGeom");
  geometry.setAttribute("prst", "line");
  append(geometry, createElement(doc, A_NS, "a:avLst"));
  append(shapeProperties, geometry);

  // Black connector with arrowhead
  const line = createElement(doc, A_NS, "a:ln");
  line.setAttribute("w", "19050");

  const fill = createElement(doc, A_NS, "a:solidFill");
  const color = createElement(doc, A_NS, "a:srgbClr");
  color.setAttribute("val", "000000");

  append(fill, color);
  append(line, fill);

  const arrow = createElement(doc, A_NS, "a:headEnd");
  arrow.setAttribute("type", "triangle");
  arrow.setAttribute("w", "sm");
  arrow.setAttribute("len", "sm");
  append(line, arrow);

  append(shapeProperties, line);

  append(shape, nonVisual);
  append(shape, shapeProperties);

  return shape;
};

const renderFlowchartGroup = (doc, layout, options = {}) => {
  if (!layout || !Array.isArray(layout.nodes) || !layout.nodes.length) {
    throw new Error("A valid flowchart layout is required.");
  }

  const { maxWidth = 6000000 } = options;

  const coordinateScale = 10000;

  const originalWidth = layout.width * coordinateScale;
  const originalHeight = layout.height * coordinateScale;

  const reduction = Math.min(1, maxWidth / originalWidth);

  const groupWidth = Math.round(originalWidth * reduction);
  const groupHeight = Math.round(originalHeight * reduction);

  const paragraph = createElement(doc, W_NS, "w:p");

  const paragraphProperties = createElement(doc, W_NS, "w:pPr");
  const justification = createElement(doc, W_NS, "w:jc");
  justification.setAttribute("w:val", "center");

  append(paragraphProperties, justification);
  append(paragraph, paragraphProperties);

  const drawing = createElement(doc, W_NS, "w:drawing");
  const inline = createElement(doc, WP_NS, "wp:inline");

  ["distT", "distB", "distL", "distR"].forEach((attribute) => {
    inline.setAttribute(attribute, "0");
  });

  const extent = createElement(doc, WP_NS, "wp:extent");
  extent.setAttribute("cx", String(groupWidth));
  extent.setAttribute("cy", String(groupHeight));
  append(inline, extent);

  const documentProperties = createElement(doc, WP_NS, "wp:docPr");
  documentProperties.setAttribute("id", String(options.id || 100));
  documentProperties.setAttribute("name", "Junnu Flowchart");
  append(inline, documentProperties);

  const frameProperties = createElement(doc, WP_NS, "wp:cNvGraphicFramePr");
  append(frameProperties, createElement(doc, A_NS, "a:graphicFrameLocks"));
  append(inline, frameProperties);

  const graphic = createElement(doc, A_NS, "a:graphic");
  const graphicData = createElement(doc, A_NS, "a:graphicData");

  graphicData.setAttribute("uri", WPG_NS);

  const group = createElement(doc, WPG_NS, "wpg:wgp");

  const groupNonVisual = createElement(doc, WPG_NS, "wpg:cNvGrpSpPr");
  append(groupNonVisual, createElement(doc, A_NS, "a:grpSpLocks"));
  append(group, groupNonVisual);

  const groupProperties = createElement(doc, WPG_NS, "wpg:grpSpPr");
  const groupTransform = createElement(doc, A_NS, "a:xfrm");

  const groupOffset = createElement(doc, A_NS, "a:off");
  groupOffset.setAttribute("x", "0");
  groupOffset.setAttribute("y", "0");

  const groupExtent = createElement(doc, A_NS, "a:ext");
  groupExtent.setAttribute("cx", String(groupWidth));
  groupExtent.setAttribute("cy", String(groupHeight));

  const childOffset = createElement(doc, A_NS, "a:chOff");
  childOffset.setAttribute("x", "0");
  childOffset.setAttribute("y", "0");

  const childExtent = createElement(doc, A_NS, "a:chExt");
  childExtent.setAttribute("cx", String(originalWidth));
  childExtent.setAttribute("cy", String(originalHeight));

  append(groupTransform, groupOffset);
  append(groupTransform, groupExtent);
  append(groupTransform, childOffset);
  append(groupTransform, childExtent);

  append(groupProperties, groupTransform);
  append(group, groupProperties);

  const nodeById = new Map(layout.nodes.map((node) => [node.id, node]));

  // Draw connectors first so they appear behind the boxes.
  // Diagnostic: render only one editable box.
  append(group, createWordBox(doc, layout.nodes[0], coordinateScale));

  // Draw editable boxes over the connectors.
  layout.nodes.forEach((node) => {
    append(group, createWordBox(doc, node, coordinateScale));
  });

  append(graphicData, group);
  append(graphic, graphicData);
  append(inline, graphic);
  append(drawing, inline);
  append(paragraph, drawing);

  return paragraph;
};

module.exports = renderFlowchartGroup;

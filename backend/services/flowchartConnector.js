const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

const WP_NS =
  "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing";

const A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main";

const WPS_NS =
  "http://schemas.microsoft.com/office/word/2010/wordprocessingShape";

const createElement = (doc, namespace, name) =>
  doc.createElementNS(namespace, name);

const append = (parent, child) => {
  parent.appendChild(child);
  return child;
};

const createFlowchartConnector = (doc, options = {}) => {
  const { width = 300000, height = 200000 } = options;

  const paragraph = createElement(doc, W_NS, "w:p");
  const drawing = createElement(doc, W_NS, "w:drawing");
  const inline = createElement(doc, WP_NS, "wp:inline");

  ["distT", "distB", "distL", "distR"].forEach((attribute) => {
    inline.setAttribute(attribute, "0");
  });

  const extent = createElement(doc, WP_NS, "wp:extent");
  extent.setAttribute("cx", String(width));
  extent.setAttribute("cy", String(height));
  append(inline, extent);

  const docPr = createElement(doc, WP_NS, "wp:docPr");
  docPr.setAttribute("id", "501");
  docPr.setAttribute("name", "Flowchart Connector");
  append(inline, docPr);

  append(inline, createElement(doc, WP_NS, "wp:cNvGraphicFramePr"));

  const graphic = createElement(doc, A_NS, "a:graphic");
  const graphicData = createElement(doc, A_NS, "a:graphicData");

  graphicData.setAttribute("uri", WPS_NS);

  const shape = createElement(doc, WPS_NS, "wps:wsp");

  const nonVisual = createElement(doc, WPS_NS, "wps:cNvSpPr");
  nonVisual.setAttribute("txBox", "0");

  const shapeProperties = createElement(doc, WPS_NS, "wps:spPr");

  const transform = createElement(doc, A_NS, "a:xfrm");

  const offset = createElement(doc, A_NS, "a:off");
  offset.setAttribute("x", "0");
  offset.setAttribute("y", "0");

  const shapeExtent = createElement(doc, A_NS, "a:ext");
  shapeExtent.setAttribute("cx", String(width));
  shapeExtent.setAttribute("cy", String(height));

  append(transform, offset);
  append(transform, shapeExtent);
  append(shapeProperties, transform);

  const geometry = createElement(doc, A_NS, "a:prstGeom");
  geometry.setAttribute("prst", "line");
  append(geometry, createElement(doc, A_NS, "a:avLst"));
  append(shapeProperties, geometry);

  const line = createElement(doc, A_NS, "a:ln");
  line.setAttribute("w", "19050");

  const fill = createElement(doc, A_NS, "a:solidFill");
  const color = createElement(doc, A_NS, "a:srgbClr");
  color.setAttribute("val", "000000");

  append(fill, color);
  append(line, fill);

  const arrow = createElement(doc, A_NS, "a:tailEnd");
  arrow.setAttribute("type", "triangle");
  arrow.setAttribute("w", "sm");
  arrow.setAttribute("len", "sm");

  append(line, arrow);
  append(shapeProperties, line);

  append(shape, nonVisual);
  append(shape, shapeProperties);

  append(graphicData, shape);
  append(graphic, graphicData);
  append(inline, graphic);
  append(drawing, inline);
  append(paragraph, drawing);

  return paragraph;
};

module.exports = createFlowchartConnector;

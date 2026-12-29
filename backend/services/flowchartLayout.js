/**
 * Converts recursive flowchart roots into layout information.
 *
 * Each node receives:
 * - x: horizontal position
 * - y: vertical level
 * - width: box width
 * - height: box height
 *
 * Connections are calculated separately.
 */

const calculateFlowchartLayout = (roots, options = {}) => {
  const {
    boxWidth = 180,
    boxHeight = 55,
    horizontalGap = 35,
    verticalGap = 55,
  } = options;

  if (!Array.isArray(roots) || roots.length === 0) {
    throw new Error("Flowchart requires at least one root.");
  }

  const nodes = [];
  const connections = [];

  let nextId = 1;

  const measureSubtree = (node) => {
    const children = node.children || [];

    if (children.length === 0) {
      return boxWidth;
    }

    const childrenWidth = children.reduce(
      (total, child) => total + measureSubtree(child),
      0,
    );

    return Math.max(
      boxWidth,
      childrenWidth + horizontalGap * (children.length - 1),
    );
  };

  const placeNode = (node, x, y, parentId = null) => {
    const id = nextId++;

    nodes.push({
      id,
      text: node.text || "",
      x,
      y,
      width: boxWidth,
      height: boxHeight,
    });

    if (parentId !== null) {
      connections.push({
        from: parentId,
        to: id,
      });
    }

    const children = node.children || [];

    if (children.length === 0) return;

    const subtreeWidths = children.map(measureSubtree);

    const totalWidth =
      subtreeWidths.reduce((a, b) => a + b, 0) +
      horizontalGap * (children.length - 1);

    let childX = x + boxWidth / 2 - totalWidth / 2;

    children.forEach((child, index) => {
      const width = subtreeWidths[index];

      placeNode(
        child,
        childX + width / 2 - boxWidth / 2,
        y + boxHeight + verticalGap,
        id,
      );

      childX += width + horizontalGap;
    });
  };

  const rootWidths = roots.map(measureSubtree);

  const totalRootWidth =
    rootWidths.reduce((a, b) => a + b, 0) + horizontalGap * (roots.length - 1);

  let rootX = 0;

  roots.forEach((root, index) => {
    const width = rootWidths[index];

    placeNode(root, rootX + width / 2 - boxWidth / 2, 0);

    rootX += width + horizontalGap;
  });

  return {
    nodes,
    connections,
    width: totalRootWidth,
    height: Math.max(...nodes.map((node) => node.y + node.height)),
  };
};

module.exports = calculateFlowchartLayout;

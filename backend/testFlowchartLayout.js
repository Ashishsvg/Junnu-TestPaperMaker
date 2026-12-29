const calculateFlowchartLayout = require("./services/flowchartLayout");

const roots = [
  {
    text: "Main Process",
    children: [
      {
        text: "Option A",
        children: [
          { text: "Result A1", children: [] },
          { text: "Result A2", children: [] },
        ],
      },
      {
        text: "Option B",
        children: [{ text: "Result B1", children: [] }],
      },
    ],
  },
];

const layout = calculateFlowchartLayout(roots);

console.log("NODES:");
console.table(layout.nodes);

console.log("CONNECTIONS:");
console.table(layout.connections);

console.log("TOTAL DIMENSIONS:");
console.log({
  width: layout.width,
  height: layout.height,
});

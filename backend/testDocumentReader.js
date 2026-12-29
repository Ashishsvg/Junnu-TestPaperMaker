const fs = require("fs");
const readDocument = require("./services/documentReader");

const test = async () => {
  try {
    const buffer = fs.readFileSync("./templates/school-template.docx");
    const result = await readDocument(buffer);

    console.log("\nFLOWCHART AREA (Blocks 168–196):\n");

    result.blocks.slice(168, 197).forEach((block, index) => {
      const actualIndex = index + 168;

      console.log(`\nBLOCK ${actualIndex} — ${block.type}`);

      if (block.type === "paragraph") {
        console.log("Text:", JSON.stringify(block.text));
      } else if (block.type === "table") {
        console.log("Rows:", JSON.stringify(block.rows));
      } else if (block.type === "flowchart") {
        console.log("Title:", block.title);
        console.log("Direction:", block.direction);
        console.log("Number of nodes:", block.nodes.length);
        console.log("Nodes:", JSON.stringify(block.nodes, null, 2));
      }
    });
  } catch (error) {
    console.error(error);
  }
};

test();

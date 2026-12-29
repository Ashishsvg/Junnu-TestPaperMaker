const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "test-output", "questionPaper.json");

const paper = JSON.parse(fs.readFileSync(filePath, "utf8"));

let questionCount = 0;
let flowchartCount = 0;
let tableCount = 0;

const inspectItem = (item, depth = 0) => {
  const indent = "  ".repeat(depth);

  if (item.type === "question") {
    questionCount++;

    console.log(
      `${indent}QUESTION ${item.number || "(unnumbered)"}`,
      item.heading || item.text || "",
    );

    console.log(`${indent}Marks:`, item.marks.value, `(${item.marks.source})`);

    if (item.childRelation) {
      console.log(`${indent}Relationship:`, item.childRelation);
    }
  } else {
    console.log(`${indent}${item.type.toUpperCase()}:`, item.text || "");
  }

  for (const content of item.content || []) {
    if (content.type === "flowchart") {
      flowchartCount++;

      console.log(`${indent}  FLOWCHART:`, content.title);
      console.log(`${indent}  Direction:`, content.direction);
      console.log(`${indent}  Nodes:`, content.nodes?.length);

      content.nodes?.forEach((node, index) => {
        console.log(
          `${indent}    Node ${index + 1}:`,
          JSON.stringify(node.text),
        );
      });
    }

    if (content.type === "table") {
      tableCount++;
      console.log(`${indent}  TABLE:`, JSON.stringify(content.rows));
    }
  }

  for (const child of item.children || []) {
    inspectItem(child, depth + 1);
  }
};

console.log("\nQUESTION PAPER STRUCTURE\n");

paper.sections.forEach((section, index) => {
  console.log(`\n========== SECTION ${index + 1} ==========`);
  console.log(section.heading);

  section.items.forEach((item) => inspectItem(item));
});

console.log("\n========== TOTALS ==========");
console.log("Questions:", questionCount);
console.log("Tables:", tableCount);
console.log("Flowcharts:", flowchartCount);
console.log("Review flags:", paper.reviewFlags.length);

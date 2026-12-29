const fs = require("fs");
const path = require("path");

const paper = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "test-output", "questionPaper.json"),
    "utf8",
  ),
);

const inspectContent = (item, location) => {
  console.log(`\n${location}`);
  console.log("Type:", item.type);
  console.log("Heading:", item.heading);
  console.log("Text:", item.text);

  (item.content || []).forEach((content, index) => {
    console.log(`\n  Content ${index + 1}:`);
    console.log("  Type:", content.type);

    if (content.text) {
      console.log("  Text:", content.text);
    }

    if (content.title) {
      console.log("  Title:", content.title);
    }

    if (content.rows) {
      console.log("  Rows:", JSON.stringify(content.rows));
    }

    if (content.nodes) {
      console.log("  Nodes:", JSON.stringify(content.nodes));
    }

    if (content.items) {
      console.log("  List:", JSON.stringify(content.items));
    }
  });

  (item.children || []).forEach((child, index) => {
    inspectContent(child, `${location} > Child ${index + 1}`);
  });
};

paper.sections.forEach((section, sectionIndex) => {
  console.log("\n================================");
  console.log(section.heading);
  console.log("================================");

  section.items.forEach((item, itemIndex) => {
    inspectContent(item, `Section ${sectionIndex + 1} > Item ${itemIndex + 1}`);
  });
});

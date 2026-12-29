const JSZip = require("jszip");
const fs = require("fs");

async function inspect() {
  const filePath = "./test-output/flowchart-group-test.docx";

  const buffer = fs.readFileSync(filePath);
  const zip = await JSZip.loadAsync(buffer);

  console.log("DOCX ZIP CONTENTS:");
  Object.keys(zip.files).forEach((file) => {
    console.log(file);
  });

  const xml = await zip.file("word/document.xml").async("string");

  fs.writeFileSync("./test-output/broken-document.xml", xml);

  console.log("\nXML extracted successfully!");
  console.log("Saved: test-output/broken-document.xml");
}

inspect().catch(console.error);

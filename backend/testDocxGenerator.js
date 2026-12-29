const path = require("path");

const generateDocument = require("./services/docxGenerator");

const questionPaper = require("./test-output/validatedQuestionPaper.json");

async function test() {
  const templatePath = path.join(
    __dirname,
    "templates",
    "school-template.docx",
  );

  const outputPath = path.join(
    __dirname,
    "test-output",
    "generated-question-paper.docx",
  );

  await generateDocument(questionPaper, templatePath, outputPath);

  console.log("QUESTION PAPER GENERATED!");
  console.log(outputPath);
}

test().catch(console.error);

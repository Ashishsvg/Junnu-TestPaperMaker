const fs = require("fs");
const path = require("path");

const { validateQuestionPaper } = require("./services/documentValidator");

const filePath = path.join(__dirname, "test-output", "questionPaper.json");

const questionPaper = JSON.parse(fs.readFileSync(filePath, "utf8"));

const result = validateQuestionPaper(questionPaper);

if (result.valid) {
  console.log("VALIDATION SUCCESSFUL!");
  console.log("Sections:", result.questionPaper.sections.length);
  console.log("Review flags:", result.questionPaper.reviewFlags.length);

  console.log("\nREVIEW FLAGS:");

  result.questionPaper.reviewFlags.forEach((flag, index) => {
    console.log(`${index + 1}. ${flag.message}`);
  });

  const outputPath = path.join(
    __dirname,
    "test-output",
    "validatedQuestionPaper.json",
  );

  fs.writeFileSync(
    outputPath,
    JSON.stringify(result.questionPaper, null, 2),
    "utf8",
  );

  console.log("\nValidated JSON saved:", outputPath);
} else {
  console.log("VALIDATION FAILED!");

  console.log("\nERRORS:");

  result.errors.forEach((error) => {
    console.log(error.path, "-", error.message);
  });
}

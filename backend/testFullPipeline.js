require("dotenv").config();

const fs = require("fs");
const path = require("path");

const { processDocument } = require("./services/documentPipeline");

const test = async () => {
  try {
    // Development test input
    const inputPath = path.join(
      __dirname,
      "test-input",
      "random-unformatted-paper.docx",
    );

    // Template
    const templatePath = path.join(
      __dirname,
      "templates",
      "school-template.docx",
    );

    // Output directory
    const outputDirectory = path.join(__dirname, "test-output");

    fs.mkdirSync(outputDirectory, { recursive: true });

    const outputPath = path.join(
      outputDirectory,
      "generated-question-paper.docx",
    );

    // Remove previous output so stale files cannot be mistaken
    // for the result of this execution.
    fs.rmSync(outputPath, { force: true });

    console.log("\nStarting Junnu full pipeline...");

    // Read input file
    const buffer = fs.readFileSync(inputPath);

    // Run complete pipeline
    const result = await processDocument(buffer, templatePath, outputPath);

    // Save intermediate JSON files for debugging
    fs.writeFileSync(
      path.join(outputDirectory, "questionPaper.json"),
      JSON.stringify(result.questionPaper, null, 2),
      "utf8",
    );

    fs.writeFileSync(
      path.join(outputDirectory, "documentData.json"),
      JSON.stringify(result.documentData, null, 2),
      "utf8",
    );

    console.log("\nOUTPUT FILES");
    console.log("-------------------------");
    console.log("Generated Word:", result.outputPath);
    console.log("Question JSON: test-output/questionPaper.json");
    console.log("Extracted data: test-output/documentData.json");
  } catch (error) {
    console.error("\nPIPELINE FAILED!");
    console.error(error.message);
  }
};

test();

require("dotenv").config();

const fs = require("fs");
const path = require("path");

const readDocument = require("./services/documentReader");
const { analyzeQuestionPaper } = require("./services/questionPaperAnalyzer");

const test = async () => {
  try {
    console.log("\n1. Reading Word document...");

    const filePath = path.join(
      __dirname,
      "test-input",
      "random-unformatted-paper.docx",
    );

    const buffer = fs.readFileSync(filePath);
    const documentData = await readDocument(buffer);

    console.log("Document extracted successfully!");
    console.log("Blocks:", documentData.blockCount);

    console.log("\n2. Sending document to Gemini...");

    const questionPaper = await analyzeQuestionPaper(documentData);

    console.log("\n3. Gemini analysis completed!");

    // Save the complete JSON response.
    const outputDirectory = path.join(__dirname, "test-output");

    fs.mkdirSync(outputDirectory, { recursive: true });

    const outputPath = path.join(outputDirectory, "questionPaper.json");

    fs.writeFileSync(
      outputPath,
      JSON.stringify(questionPaper, null, 2),
      "utf8",
    );

    console.log("\nJSON saved successfully!");
    console.log("Location:", outputPath);

    // Print a small summary instead of flooding the terminal.
    console.log("\nANALYSIS SUMMARY");
    console.log("-------------------------");

    console.log("Metadata:", questionPaper.metadata);
    console.log("Number of sections:", questionPaper.sections.length);

    questionPaper.sections.forEach((section, index) => {
      console.log(
        `Section ${index + 1}:`,
        section.heading,
        "| Items:",
        section.items.length,
      );
    });

    console.log("Review flags:", questionPaper.reviewFlags.length);
  } catch (error) {
    console.error("\nTEST FAILED:");
    console.error(error.message);
  }
};

test();

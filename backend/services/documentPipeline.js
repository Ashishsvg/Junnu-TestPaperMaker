const readDocument = require("./documentReader");
const { analyzeQuestionPaper } = require("./questionPaperAnalyzer");
const { validateQuestionPaper } = require("./documentValidator");
const generateDocument = require("./docxGenerator");

const processDocument = async (buffer, templatePath, outputPath) => {
  console.log("\n========== JUNNU PIPELINE ==========");

  // STEP 1: Read document
  console.log("\n1. Reading document...");

  const documentData = await readDocument(buffer);

  console.log("Document extracted successfully!");
  console.log("Blocks:", documentData.blockCount);

  // STEP 2: Gemini analysis
  console.log("\n2. Analyzing document with Gemini...");

  const questionPaper = await analyzeQuestionPaper(documentData);

  console.log("Gemini analysis completed!");
  console.log("Sections:", questionPaper.sections.length);

  // STEP 3: Validate JSON
  console.log("\n3. Validating question paper...");

  const validationResult = validateQuestionPaper(questionPaper);

  if (!validationResult.valid) {
    console.error("\nVALIDATION FAILED!");

    validationResult.errors.forEach((error) => {
      console.error(error.path, "-", error.message);
    });

    throw new Error("Question paper validation failed.");
  }

  const validatedQuestionPaper = validationResult.questionPaper;

  console.log("Validation successful!");
  console.log("Review flags:", validatedQuestionPaper.reviewFlags.length);

  // STEP 4: Generate Word document
  console.log("\n4. Generating Word document...");

  await generateDocument(validatedQuestionPaper, templatePath, outputPath);

  console.log("\n========== PIPELINE COMPLETED ==========");
  console.log("Question paper generated successfully!");

  return {
    documentData,
    questionPaper: validatedQuestionPaper,
    outputPath,
  };
};

module.exports = { processDocument };

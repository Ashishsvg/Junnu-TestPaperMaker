const { generateText } = require("./geminiService");
const buildQuestionPaperPrompt = require("./questionPaperPrompt");

// Convert Gemini's response into a JavaScript object.
const parseGeminiJSON = (response) => {
  if (!response || typeof response !== "string") {
    throw new Error("Gemini returned an empty response.");
  }

  // Remove Markdown code fences if Gemini accidentally adds them.
  const cleanedResponse = response
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/, "")
    .replace(/\s*```$/, "")
    .trim();

  try {
    return JSON.parse(cleanedResponse);
  } catch (error) {
    throw new Error(`Gemini returned invalid JSON: ${error.message}`);
  }
};

const analyzeQuestionPaper = async (documentData) => {
  if (!documentData || !Array.isArray(documentData.blocks)) {
    throw new Error("Invalid document data supplied to Gemini.");
  }

  console.log("Sending document content to Gemini...");

  const prompt = buildQuestionPaperPrompt(documentData);

  const response = await generateText(prompt);

  console.log("Gemini analysis received.");

  const questionPaper = parseGeminiJSON(response);

  // Basic structural checks. Full schema validation comes next.
  if (
    !questionPaper ||
    typeof questionPaper !== "object" ||
    Array.isArray(questionPaper)
  ) {
    throw new Error("Gemini did not return a valid question-paper object.");
  }

  if (!questionPaper.metadata || !Array.isArray(questionPaper.sections)) {
    throw new Error("Gemini response is missing metadata or sections.");
  }

  return questionPaper;
};

module.exports = { analyzeQuestionPaper };

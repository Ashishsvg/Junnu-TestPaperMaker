require("dotenv").config();

const { generateText } = require("./services/geminiService");

const testGemini = async () => {
  try {
    const result = await generateText(
      "Reply with exactly: Junnu Gemini connection successful!",
    );

    console.log("Gemini response:", result);
  } catch (error) {
    console.error("Gemini connection failed:", error.message);
  }
};

testGemini();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const generateText = async (prompt) => {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL,
        contents: prompt,
      });

      return response.text;
    } catch (error) {
      const message = error.message || "";
      const status = error.status || error.code;

      const isTemporary =
        [429, 500, 502, 503, 504].includes(Number(status)) ||
        /overloaded|busy|unavailable|resource exhausted|rate limit/i.test(
          message,
        );

      if (!isTemporary || attempt === maxAttempts) {
        throw error;
      }

      const waitTime = attempt * 3000;

      console.log(`Gemini is busy. Retrying in ${waitTime / 1000} seconds...`);

      await delay(waitTime);
    }
  }
};

module.exports = { generateText };

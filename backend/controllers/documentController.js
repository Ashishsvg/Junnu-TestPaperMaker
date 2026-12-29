const path = require("path");
const fs = require("fs");

const { processDocument } = require("../services/documentPipeline");

const uploadDocument = async (req, res) => {
  let outputPath;

  try {
    // Check whether a file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a DOCX file.",
      });
    }

    console.log("\nNew document upload received!");
    console.log("File:", req.file.originalname);

    // Select the current default template
    const templatePath = path.join(
      __dirname,
      "..",
      "templates",
      "school-template.docx",
    );

    // Create a unique output filename
    const outputDirectory = path.join(__dirname, "..", "generated");

    fs.mkdirSync(outputDirectory, { recursive: true });

    const outputFilename = `question-paper-${Date.now()}.docx`;

    outputPath = path.join(outputDirectory, outputFilename);

    // Run the complete document pipeline
    await processDocument(req.file.buffer, templatePath, outputPath);

    // Send generated Word document
    return res.download(outputPath, outputFilename, (error) => {
      if (error) {
        console.error("Download error:", error);
      }

      // Remove temporary generated file after download attempt
      fs.rmSync(outputPath, { force: true });
    });
  } catch (error) {
    console.error("Document processing failed:", error);

    if (outputPath) {
      fs.rmSync(outputPath, { force: true });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to generate question paper.",
      error: error.message,
    });
  }
};

module.exports = { uploadDocument };

const Ajv = require("ajv");
const questionPaperSchema = require("../schemas/questionPaperSchema");

const ajv = new Ajv({
  allErrors: true,
  strict: false,
});

const validateSchema = ajv.compile(questionPaperSchema);

// Add a review flag whenever marks have been inferred.
const addInferredMarksFlags = (questionPaper) => {
  const existingMessages = new Set(
    questionPaper.reviewFlags.map((flag) => flag.message),
  );

  const inspectItems = (items, sectionIndex) => {
    items.forEach((item, itemIndex) => {
      const location = `Section ${sectionIndex + 1} > Item ${itemIndex + 1}`;

      if (item.marks?.source === "inferred") {
        const identifier = item.number || location;

        const message = `Marks were inferred for ${identifier}. Please verify the marks.`;

        if (!existingMessages.has(message)) {
          questionPaper.reviewFlags.push({
            message,
            severity: "warning",
            relatedNumber: item.number || null,
          });

          existingMessages.add(message);
        }
      }

      if (Array.isArray(item.children)) {
        inspectChildren(item.children, location);
      }
    });
  };

  const inspectChildren = (children, parentLocation) => {
    children.forEach((child, childIndex) => {
      const location = `${parentLocation} > Child ${childIndex + 1}`;

      if (child.marks?.source === "inferred") {
        const identifier = child.number || location;

        const message = `Marks were inferred for ${identifier}. Please verify the marks.`;

        if (!existingMessages.has(message)) {
          questionPaper.reviewFlags.push({
            message,
            severity: "warning",
            relatedNumber: child.number || null,
          });

          existingMessages.add(message);
        }
      }

      if (Array.isArray(child.children)) {
        inspectChildren(child.children, location);
      }
    });
  };

  questionPaper.sections.forEach((section, sectionIndex) => {
    inspectItems(section.items, sectionIndex);
  });
};

// Main validation function
const validateQuestionPaper = (questionPaper) => {
  // First, validate the original JSON structure.
  const isValid = validateSchema(questionPaper);

  if (!isValid) {
    return {
      valid: false,
      errors: validateSchema.errors.map((error) => ({
        path: error.instancePath,
        message: error.message,
      })),
    };
  }

  // Apply Junnu-specific validation rules.
  addInferredMarksFlags(questionPaper);

  // Validate again after adding automatic review flags.
  const isStillValid = validateSchema(questionPaper);

  if (!isStillValid) {
    return {
      valid: false,
      errors: validateSchema.errors.map((error) => ({
        path: error.instancePath,
        message: error.message,
      })),
    };
  }

  return {
    valid: true,
    errors: [],
    questionPaper,
  };
};

module.exports = { validateQuestionPaper };

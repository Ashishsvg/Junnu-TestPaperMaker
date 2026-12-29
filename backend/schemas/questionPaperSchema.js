const questionPaperSchema = {
  type: "object",

  properties: {
    metadata: {
      type: "object",
      properties: {
        standard: { type: ["string", "null"] },
        examName: { type: ["string", "null"] },
        subject: { type: ["string", "null"] },
        totalMarks: { type: ["number", "null"] },
        duration: { type: ["string", "null"] },
      },
      required: ["standard", "examName", "subject", "totalMarks", "duration"],
    },

    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          heading: { type: ["string", "null"] },
          items: {
            type: "array",
            items: {
              $ref: "#/definitions/questionItem",
            },
          },
        },
        required: ["heading", "items"],
      },
    },

    reviewFlags: {
      type: "array",
      items: {
        type: "object",
        properties: {
          message: { type: "string" },
          severity: {
            type: "string",
            enum: ["warning", "error"],
          },
          relatedNumber: { type: ["string", "null"] },
        },
        required: ["message", "severity", "relatedNumber"],
      },
    },
  },

  required: ["metadata", "sections", "reviewFlags"],

  definitions: {
    flowchartNode: {
      type: "object",
      properties: {
        text: {
          type: "string",
        },
        children: {
          type: "array",
          items: {
            $ref: "#/definitions/flowchartNode",
          },
        },
      },
      required: ["text", "children"],
      additionalProperties: false,
    },

    questionItem: {
      type: "object",

      properties: {
        formatRole: {
          type: "string",
          enum: [
            "main_question",
            "activity_heading",
            "sub_question",
            "content_heading",
            "normal",
          ],
        },
        type: {
          type: "string",
          enum: ["question", "paragraph", "table", "flowchart", "list"],
        },

        number: { type: ["string", "null"] },
        heading: { type: ["string", "null"] },
        text: { type: ["string", "null"] },

        marks: {
          type: "object",
          properties: {
            value: { type: ["number", "null"] },
            source: {
              type: "string",
              enum: ["explicit", "inferred", "unknown"],
            },
          },
          required: ["value", "source"],
        },

        childRelation: {
          type: ["string", "null"],
          enum: ["sequential", "choose_one", null],
        },

        content: {
          type: "array",
          items: {
            type: "object",
            properties: {
              type: {
                type: "string",
                enum: ["paragraph", "table", "flowchart", "list"],
              },

              text: { type: ["string", "null"] },

              rows: {
                type: "array",
                items: {
                  type: "array",
                  items: { type: "string" },
                },
              },

              title: { type: ["string", "null"] },

              direction: {
                type: ["string", "null"],
                enum: ["vertical", "horizontal", null],
              },

              roots: {
                type: "array",
                items: {
                  $ref: "#/definitions/flowchartNode",
                },
                minItems: 1,
              },

              items: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["type"],
          },
        },

        children: {
          type: "array",
          items: {
            $ref: "#/definitions/questionItem",
          },
        },
      },

      required: [
        "type",
        "number",
        "heading",
        "text",
        "marks",
        "childRelation",
        "content",
        "children",
      ],
    },
  },
};

module.exports = questionPaperSchema;

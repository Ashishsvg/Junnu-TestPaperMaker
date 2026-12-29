const questionPaperSchema = require("../schemas/questionPaperSchema");

const buildQuestionPaperPrompt = (documentData) => {
  return `
You are Junnu, an intelligent school question-paper analyzer.

Analyze the extracted Word document and convert it into structured JSON.

YOUR OBJECTIVE:
Understand the document's question hierarchy, sections, marks,
instructions, alternatives, tables, lists and flowcharts.

STRICT RULES:

1. ORIGINAL CONTENT
- Preserve every question exactly as written.
- Never paraphrase, summarize, correct spelling or fix grammar.
- Preserve the original order.
- Never silently remove content.

2. QUESTION HIERARCHY
- Identify main questions and all nested subquestions.
- Preserve existing numbering.
- Generate suitable numbering only when clearly missing.
- Use children for nested questions.
- Use content for passages, instructions, tables, lists and diagrams.

3. MARKS
- Extract explicitly provided marks.
- Never confuse parent marks with child marks.
- Never assign parent marks to children.
- Use source "explicit" for printed marks.
- Use source "inferred" only when reasonably inferable.
- Otherwise use null and source "unknown".

4. SECTIONS
- Preserve section headings when present.
- Never invent section headings.
- Keep questions in their original sections.
- If there is no section heading, use null.

5. ALTERNATIVES
- Detect OR relationships.
- Use childRelation "choose_one" when alternatives belong
  to the same question.
- Keep alternative questions separate.

6. TABLES
- Preserve every row and cell.
- Preserve empty cells.
- Never convert tables into paragraphs.


FLOWCHART RULES:

1. Represent every flowchart using the "flowchart" type.
2. Use "roots" as an array of starting nodes.
3. Every node must contain:
   - "text": Text inside the box. Use an empty string if the box is blank.
   - "children": An array of connected child nodes.
4. A flowchart can have one or multiple root nodes.
5. A node can have zero, one, or multiple children.
6. Support unlimited branching and nesting.
7. Preserve the original logical connections between boxes.
8. Do not assume every flowchart is a simple vertical sequence.
9. Use "direction": "vertical" or "horizontal" based on the source layout.
10. Never invent missing boxes, labels, or connections.
11. If the source contains blank boxes for students to complete, preserve them as empty text nodes.
12. Do not convert flowcharts into ordinary lists or paragraphs.


8. LISTS
- Preserve list items and their order.
- Maintain numbering where present.

9. QUESTION ITEM TYPES
- Use "question" for actual questions.
- Use "paragraph" for instructions and supporting passages.
- Use "table" for tabular content.
- Use "flowchart" for process diagrams.
- Use "list" for structured lists.

10. REVIEW FLAGS
- Flag ambiguous numbering, uncertain marks,
  unclear hierarchy and missing information.
- Never silently resolve important uncertainty.

11. OUTPUT REQUIREMENTS
- Return valid JSON only.
- No Markdown fences or explanations.
- Include every required field.
- Use null when a string or number is unknown.
- Use empty arrays when there are no items.
- Follow the supplied schema exactly.

12. 
QUESTION FORMATTING CLASSIFICATION:

Every question item MUST have a "formatRole" field.

Gemini must understand the meaning and purpose of each question item from its context, not from its numbering or label.

Allowed formatRole values:

1. "main_question"
   - A major question or question group.
   - Example: Q.1 A), Q.2, Q.5 B).
   - These should be bold.

2. "activity_heading"
   - An instruction or activity heading that introduces a task.
   - Examples:
     - Complete the following table.
     - Identify the figure of speech and explain why.
     - Read the following passage and answer the questions.
     - Draft a formal letter.
     - Write a summary.
   - These should be bold.
   - An activity heading may have children, tables, passages, lists, or no nested content at all.

3. "sub_question"
   - An individual question or instruction belonging to a larger question or activity.
   - These should normally be regular weight.

    A sub_question can have its own nested subquestions.

    When an item introduces or groups multiple nested questions,
    classify it as "activity_heading" if it functions as an instruction
    or heading, or as "sub_question" if it is itself a question.

    The DOCX generator will bold a sub_question when it has children.
    Ordinary leaf sub_questions remain normal weight.
4. "content_heading"
   - A heading that identifies a piece of content, passage, poem, activity, or other material.
   - These should be bold.

5. "normal"
   - Ordinary question text, explanatory text, or content that is not functioning as a heading.
   - These should be regular weight.

CLASSIFICATION RULES:

- Never determine formatRole using numbering alone.
- Do not assume A1, A2, B1, B2, or similar labels automatically mean activity headings.
- Understand the actual wording and its relationship with surrounding content.
- An item can be an activity_heading even if it has no children or content blocks.
- An item can be an activity_heading even if its content is a table, flowchart, passage, or list.
- A question with children is not automatically an activity_heading. Understand its purpose.
- Do not classify every first-level item as main_question.
- Preserve the original question hierarchy.
- Do not modify, paraphrase, shorten, or correct the original question text.
- Every question item must have exactly one valid formatRole.
- Classification controls presentation only. It must not change question hierarchy, numbering, marks, or original wording.

IMPORTANT SCOPE RESTRICTION FOR formatRole:

The "formatRole" field applies ONLY to questionItem objects.

Do NOT add formatRole to:
- Flowchart nodes
- Table objects
- Paragraph content blocks
- List content blocks
- Other content elements

FLOWCHART NODE STRUCTURE:

Every flowchart node must contain ONLY these two properties:

{
  "text": "node text",
  "children": []
}

Do not add "type", "formatRole", or any other properties to flowchart nodes.

Flowchart nodes represent visual boxes and their connections, not question items.


EXPECTED JSON SCHEMA:

${JSON.stringify(questionPaperSchema, null, 2)}

EXTRACTED DOCUMENT:

${JSON.stringify(documentData, null, 2)}
`;
};

module.exports = buildQuestionPaperPrompt;

const mammoth = require("mammoth");
const cheerio = require("cheerio");

// Extract text while preserving basic inline formatting.
const extractRuns = ($, node) => {
  const runs = [];

  const walk = (element, formatting = {}) => {
    if (element.type === "text") {
      if (element.data) {
        runs.push({
          text: element.data,
          bold: formatting.bold || false,
          italic: formatting.italic || false,
          underline: formatting.underline || false,
        });
      }
      return;
    }

    if (element.type !== "tag") return;

    const tag = element.name;
    const nextFormatting = { ...formatting };

    if (["b", "strong"].includes(tag)) {
      nextFormatting.bold = true;
    }

    if (["i", "em"].includes(tag)) {
      nextFormatting.italic = true;
    }

    if (tag === "u") {
      nextFormatting.underline = true;
    }

    if (tag === "br") {
      runs.push({
        text: "\n",
        ...nextFormatting,
      });
      return;
    }

    if (tag === "img") {
      return;
    }

    for (const child of element.children || []) {
      walk(child, nextFormatting);
    }
  };

  walk(node);

  return runs;
};

// Convert an HTML paragraph into a Junnu block.
const extractParagraph = ($, element) => {
  const runs = extractRuns($, element);

  return {
    type: "paragraph",
    text: runs
      .map((run) => run.text)
      .join("")
      .trim(),
    runs,
  };
};

// Extract actual Word tables.
const extractTable = ($, element) => {
  const rows = [];

  $(element)
    .find("tr")
    .each((_, row) => {
      const cells = [];

      $(row)
        .children("th, td")
        .each((_, cell) => {
          cells.push($(cell).text().trim());
        });

      if (cells.length) {
        rows.push(cells);
      }
    });

  return {
    type: "table",
    rows,
  };
};

// Main document reader.
const isEmptySingleCellTable = (block) => {
  return (
    block.type === "table" &&
    block.rows.length === 1 &&
    block.rows[0].length === 1 &&
    block.rows[0][0].trim() === ""
  );
};

const isDownArrow = (block) => {
  return block.type === "paragraph" && block.text.trim() === "↓";
};
const detectFlowcharts = (blocks) => {
  const updatedBlocks = [];

  let i = 0;

  while (i < blocks.length) {
    const currentBlock = blocks[i];

    // Look for a non-empty, single-cell table.
    const isTitleTable =
      currentBlock.type === "table" &&
      currentBlock.rows.length === 1 &&
      currentBlock.rows[0].length === 1 &&
      currentBlock.rows[0][0].trim() !== "";

    if (isTitleTable) {
      let j = i + 1;
      const nodes = [];

      // Check for arrow + empty table patterns.
      while (
        j + 1 < blocks.length &&
        isDownArrow(blocks[j]) &&
        isEmptySingleCellTable(blocks[j + 1])
      ) {
        nodes.push({ text: "" });
        j += 2;
      }

      // Only combine if we found a genuine sequence.
      if (nodes.length > 0) {
        updatedBlocks.push({
          type: "flowchart",
          title: currentBlock.rows[0][0],
          direction: "vertical",
          nodes,
        });

        i = j;
        continue;
      }
    }

    updatedBlocks.push(currentBlock);
    i++;
  }

  return updatedBlocks;
};
const readDocument = async (fileBuffer) => {
  if (!Buffer.isBuffer(fileBuffer)) {
    throw new Error("A valid DOCX buffer is required");
  }

  const result = await mammoth.convertToHtml({
    buffer: fileBuffer,
  });
  const $ = cheerio.load(result.value);
  const blocks = [];

  // Iterate directly over top-level HTML elements.
  $("body")
    .children()
    .each((_, element) => {
      const tag = element.name;

      if (tag === "p" || /^h[1-6]$/.test(tag)) {
        const paragraph = extractParagraph($, element);

        if (paragraph.text) {
          blocks.push(paragraph);
        }
      } else if (tag === "table") {
        blocks.push(extractTable($, element));
      } else if (tag === "ol" || tag === "ul") {
        $(element)
          .children("li")
          .each((_, item) => {
            blocks.push({
              type: "list_item",
              listType: tag === "ol" ? "numbered" : "bulleted",
              text: $(item)
                .clone()
                .children("ol, ul")
                .remove()
                .end()
                .text()
                .trim(),
            });
          });
      } else if (tag === "div" || tag === "blockquote") {
        const paragraph = extractParagraph($, element);

        if (paragraph.text) {
          blocks.push(paragraph);
        }
      }
    });

  const processedBlocks = detectFlowcharts(blocks);

  const plainText = processedBlocks
    .map((block) => {
      if (block.type === "table") {
        return block.rows.map((row) => row.join(" | ")).join("\n");
      }

      if (block.type === "flowchart") {
        return [block.title, ...block.nodes.map((node) => node.text)].join(
          "\n",
        );
      }

      return block.text || "";
    })
    .join("\n");

  return {
    sourceType: "docx",
    blockCount: processedBlocks.length,
    blocks: processedBlocks,
    plainText,
    warnings: result.messages.map((message) => message.message),
  };
};

module.exports = readDocument;

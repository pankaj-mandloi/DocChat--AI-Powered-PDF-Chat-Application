const CHUNK_CHARS = 800;
const OVERLAP_CHARS = 100;

const extractTextFromPDF = async (buffer) => {
  const pdfParse = require("pdf-parse");
  const data = await pdfParse(buffer);
  return {
    text: data.text,
    pageCount: data.numpages,
  };
};

const chunkText = (text, pageCount = 1) => {
  const chunks = [];
  const cleanText = text.replace(/\s+/g, " ").trim();
  if (!cleanText) return chunks;

  const STEP = CHUNK_CHARS - OVERLAP_CHARS;
  let start = 0;
  let chunkIndex = 0;

  while (start < cleanText.length) {
    const end = Math.min(start + CHUNK_CHARS, cleanText.length);
    const chunk = cleanText.slice(start, end).trim();

    if (chunk.length > 30) {
      const estimatedPage = Math.min(
        Math.ceil((end / cleanText.length) * pageCount) || 1,
        pageCount
      );
      chunks.push({ text: chunk, chunkIndex, pageNumber: estimatedPage });
      chunkIndex++;
    }

    start += STEP;
  }

  return chunks;
};

module.exports = { extractTextFromPDF, chunkText };
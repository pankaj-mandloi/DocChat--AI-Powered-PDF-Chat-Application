const Document = require("../models/Document.model");
const Chunk = require("../models/Chunk.model");
const ChatHistory = require("../models/ChatHistory.model");
const { extractTextFromPDF, chunkText } = require("../utils/pdfProcessor");
const { embedDocument } = require("../utils/gemini");

const BATCH_SIZE = 10;        // chunks processed before a longer pause
const DELAY_BETWEEN_CHUNKS = 300;  // ms between individual embeds
const DELAY_BETWEEN_BATCHES = 1500; // ms pause after each batch — lets memory settle

const processDocument = async (buffer, document, userId) => {
  try {
    // Step 1: Parse PDF
    console.log("📖 Parsing PDF...");
    const { text, pageCount } = await extractTextFromPDF(buffer);

    // Free buffer immediately
    buffer = null;

    console.log(`📄 PDF parsed: ${pageCount} pages, ${text.length} characters`);
    await Document.findByIdAndUpdate(document._id, { pageCount });

    // Step 2: Chunk text — no artificial cap, process everything
    const chunks = chunkText(text, pageCount);
    if (chunks.length === 0) throw new Error("No text content found in PDF");
    console.log(`✂️  Created ${chunks.length} chunks`);

    // Step 3: Embed in batches — pause between batches to keep memory stable
    let processed = 0;
    let failed = 0;

    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);

      for (const chunk of batch) {
        try {
          const embedding = await embedDocument(chunk.text);

          await Chunk.create({
            documentId: document._id,
            userId,
            text: chunk.text,
            pageNumber: chunk.pageNumber,
            chunkIndex: chunk.chunkIndex,
            embedding,
          });

          processed++;
          console.log(`✅ ${processed}/${chunks.length} chunks embedded`);

          await new Promise((r) => setTimeout(r, DELAY_BETWEEN_CHUNKS));
        } catch (err) {
          failed++;
          console.error(`❌ Chunk ${chunk.chunkIndex} failed:`, err.message);
        }
      }

      // Pause between batches — gives GC a chance to reclaim memory
      if (i + BATCH_SIZE < chunks.length) {
        console.log(`⏸  Batch done (${processed} so far), pausing before next batch...`);
        await new Promise((r) => setTimeout(r, DELAY_BETWEEN_BATCHES));
      }
    }

    // Step 4: Mark ready — fail the whole document only if nothing was saved
    if (processed === 0) {
      throw new Error("All chunks failed to embed");
    }

    await Document.findByIdAndUpdate(document._id, {
      status: "ready",
      chunkCount: processed,
    });

    console.log(`🎉 Done! ${processed}/${chunks.length} chunks saved${failed > 0 ? ` (${failed} failed)` : ""}`);

  } catch (error) {
    await Document.findByIdAndUpdate(document._id, {
      status: "failed",
      errorMessage: error.message,
    });
    console.error("❌ Processing failed:", error.message);
  }
};

const getAllDocuments = async (userId) => {
  return Document.find({ userId }).sort({ createdAt: -1 });
};

const deleteDocument = async (documentId, userId) => {
  const document = await Document.findOne({ _id: documentId, userId });
  if (!document) throw new Error("Document not found");

  await Promise.all([
    Chunk.deleteMany({ documentId }),
    ChatHistory.deleteMany({ documentId }),
    document.deleteOne(),
  ]);
};

module.exports = { processDocument, getAllDocuments, deleteDocument };
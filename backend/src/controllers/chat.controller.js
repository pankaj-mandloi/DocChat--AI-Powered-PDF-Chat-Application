const Document = require("../models/Document.model");
const {
  vectorSearch,
  saveChatMessage,
  getChatHistory,
  clearChatHistory,
  normalizeDocumentIds,
} = require("../services/chat.service");
const { embedQuery, generateAnswerStream, GeminiQuotaError } = require("../utils/gemini");

// POST /api/chat
const chat = async (req, res) => {
  try {
    const { question } = req.body;
    const rawIds = req.body.documentIds || req.body.documentId;

    if (!question || !rawIds) {
      return res.status(400).json({ message: "question and documentIds required" });
    }

    const documentIds = normalizeDocumentIds(rawIds);

    // Check all documents exist, belong to user, and are ready
    const documents = await Document.find({
      _id: { $in: documentIds },
      userId: req.user._id,
    });

    if (documents.length !== documentIds.length) {
      return res.status(404).json({ message: "One or more documents not found" });
    }

    const notReady = documents.find((d) => d.status !== "ready");
    if (notReady) {
      return res.status(400).json({
        message: `"${notReady.fileName}" is not ready yet. Status: ${notReady.status}`,
      });
    }

    const docNameById = {};
    documents.forEach((d) => {
      docNameById[d._id.toString()] = d.fileName;
    });

    // Step 1: Embed the question
    let queryEmbedding;
    try {
      queryEmbedding = await embedQuery(question);
    } catch (error) {
      if (error instanceof GeminiQuotaError) {
        return res.status(503).json({ message: error.message });
      }
      throw error;
    }

    // Step 2: Vector search
    const relevantChunks = await vectorSearch(
      queryEmbedding,
      req.user._id,
      documentIds
    );

    // Step 3: Fetch recent chat history for context
    const chatHistory = await getChatHistory(req.user._id, documentIds);
    const recentHistory = chatHistory.slice(-6); // last 3 exchanges

    // Step 4: Setup SSE
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    if (relevantChunks.length === 0) {
      const fallback = "I don't have enough information in these documents to answer that question.";
      res.write(`data: ${JSON.stringify({ type: "text", content: fallback })}\n\n`);
      await saveChatMessage(req.user._id, documentIds, question, fallback, []);
      res.write(`data: ${JSON.stringify({ type: "done", sources: [] })}\n\n`);
      return res.end();
    }

    // Step 5: Generate answer with context
    let fullAnswer = "";
    try {
      const stream = generateAnswerStream(question, relevantChunks, recentHistory);
      for await (const chunk of stream) {
        fullAnswer += chunk;
        res.write(`data: ${JSON.stringify({ type: "text", content: chunk })}\n\n`);
      }
    } catch (error) {
      const message = error instanceof GeminiQuotaError
        ? error.message
        : "Something went wrong while generating the answer.";
      res.write(`data: ${JSON.stringify({ type: "error", message })}\n\n`);
      return res.end();
    }

    // Step 6: Save to history and send sources
    const sources = relevantChunks.map((c) => ({
      text: c.text.slice(0, 200) + (c.text.length > 200 ? "..." : ""),
      pageNumber: c.pageNumber,
      chunkIndex: c.chunkIndex,
      documentId: c.documentId,
      documentName: docNameById[c.documentId?.toString()] || "Unknown",
    }));

    await saveChatMessage(req.user._id, documentIds, question, fullAnswer, sources);
    res.write(`data: ${JSON.stringify({ type: "done", sources })}\n\n`);
    res.end();

  } catch (error) {
    console.error("Chat error:", error.message);
    if (!res.headersSent) {
      res.status(500).json({ message: error.message });
    } else {
      res.write(`data: ${JSON.stringify({ type: "error", message: error.message })}\n\n`);
      res.end();
    }
  }
};

// GET /api/chat/history/:docIds
const getHistory = async (req, res) => {
  try {
    const messages = await getChatHistory(req.user._id, req.params.docIds);
    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/chat/history/:docIds
const clearHistory = async (req, res) => {
  try {
    await clearChatHistory(req.user._id, req.params.docIds);
    res.json({ message: "Chat history cleared" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { chat, getHistory, clearHistory };
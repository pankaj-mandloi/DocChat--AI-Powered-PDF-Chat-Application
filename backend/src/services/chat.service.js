const mongoose = require("mongoose");
const Chunk = require("../models/Chunk.model");
const ChatHistory = require("../models/ChatHistory.model");
const { embedQuery } = require("../utils/gemini");

const SIMILARITY_THRESHOLD = 0.5;
const TOP_K = 5;

// Normalizes a documentIds input (single id, array, or comma string) into a
// sorted array of string ids — used both for the search filter and for
// finding/creating a consistent ChatHistory session.
const normalizeDocumentIds = (documentIds) => {
  let arr;
  if (Array.isArray(documentIds)) {
    arr = documentIds;
  } else if (typeof documentIds === "string") {
    arr = documentIds.split(",").map((id) => id.trim()).filter(Boolean);
  } else {
    arr = [documentIds];
  }
  return [...new Set(arr.map((id) => id.toString()))].sort();
};

const vectorSearch = async (queryEmbedding, userId, documentIds) => {
  const ids = normalizeDocumentIds(documentIds).map(
    (id) => new mongoose.Types.ObjectId(id)
  );

  const results = await Chunk.aggregate([
    {
      $vectorSearch: {
        index: "vector_index",
        path: "embedding",
        queryVector: queryEmbedding,
        numCandidates: TOP_K * ids.length * 10,
        limit: TOP_K * ids.length, // more candidates when searching across multiple docs
        filter: {
          $and: [
            { userId: new mongoose.Types.ObjectId(userId) },
            { documentId: { $in: ids } },
          ],
        },
      },
    },
    {
      $project: {
        text: 1,
        pageNumber: 1,
        chunkIndex: 1,
        documentId: 1,
        score: { $meta: "vectorSearchScore" },
      },
    },
    { $sort: { score: -1 } },
    { $limit: TOP_K }, // keep only the overall top K across all documents
  ]);

  return results.filter((r) => r.score >= SIMILARITY_THRESHOLD);
};

const saveChatMessage = async (userId, documentIds, question, answer, sources) => {
  const ids = normalizeDocumentIds(documentIds);

  // First try to find an existing session with this exact set of document ids
  const existing = await ChatHistory.findOne({
    userId,
    documentIds: { $size: ids.length, $all: ids },
  });

  if (existing) {
    existing.messages.push(
      { role: "user", content: question },
      { role: "assistant", content: answer, sources }
    );
    await existing.save();
    return existing;
  }

  // No existing session — create a new one
  return ChatHistory.create({
    userId,
    documentIds: ids,
    messages: [
      { role: "user", content: question },
      { role: "assistant", content: answer, sources },
    ],
  });
};

const getChatHistory = async (userId, documentIds) => {
  const ids = normalizeDocumentIds(documentIds);
  const history = await ChatHistory.findOne({
    userId,
    documentIds: { $size: ids.length, $all: ids },
  });
  return history ? history.messages : [];
};

const clearChatHistory = async (userId, documentIds) => {
  const ids = normalizeDocumentIds(documentIds);
  await ChatHistory.findOneAndUpdate(
    { userId, documentIds: { $size: ids.length, $all: ids } },
    { $set: { messages: [] } }
  );
};

module.exports = {
  vectorSearch,
  saveChatMessage,
  getChatHistory,
  clearChatHistory,
  embedQuery,
  normalizeDocumentIds,
};
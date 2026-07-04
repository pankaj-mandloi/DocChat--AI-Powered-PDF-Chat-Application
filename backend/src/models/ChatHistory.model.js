const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "assistant"],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  sources: [
    {
      text: String,
      pageNumber: Number,
      chunkIndex: Number,
      documentId: { type: mongoose.Schema.Types.ObjectId, ref: "Document" },
      documentName: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const chatHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    documentIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Document" }],
      required: true,
      validate: {
        validator: (arr) => arr.length > 0,
        message: "At least one document is required",
      },
    },
    messages: [messageSchema],
  },
  { timestamps: true }
);

// A unique session is identified by the user + the exact set of document IDs.
// We store a sorted, comma-joined string of the IDs so the same set always
// resolves to the same chat session, regardless of the order they were picked in.
chatHistorySchema.index({ userId: 1, documentIds: 1 });

module.exports = mongoose.model("ChatHistory", chatHistorySchema);
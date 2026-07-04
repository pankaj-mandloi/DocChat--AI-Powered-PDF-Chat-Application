const Document = require("../models/Document.model");
const { processDocument, getAllDocuments, deleteDocument } = require("../services/document.service");

// POST /api/documents/upload
const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "PDF file required" });
    }

    const fileName = req.file.originalname.replace(/\.pdf$/i, "");

    // Duplicate check — same user, same original filename, same size
    const existing = await Document.findOne({
      userId: req.user._id,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      status: { $ne: "failed" },
    });

    if (existing) {
      return res.status(409).json({
        message: `"${fileName}" is already uploaded.`,
        document: {
          id: existing._id,
          fileName: existing.fileName,
          status: existing.status,
        },
      });
    }

    const document = await Document.create({
      userId: req.user._id,
      fileName,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      status: "processing",
    });

    // Respond immediately — process in background
    res.status(202).json({
      message: "Upload received. Processing started.",
      document: {
        id: document._id,
        fileName: document.fileName,
        status: document.status,
      },
    });

    // Background processing
    processDocument(req.file.buffer, document, req.user._id).catch((err) => {
      console.error("Processing error:", err.message);
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/documents
const getDocuments = async (req, res) => {
  try {
    const documents = await getAllDocuments(req.user._id);
    res.json({ documents });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/documents/:id
const getDocument = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }
    res.json({ document });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/documents/:id
const removeDocument = async (req, res) => {
  try {
    await deleteDocument(req.params.id, req.user._id);
    res.json({ message: "Document deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadDocument, getDocuments, getDocument, removeDocument };
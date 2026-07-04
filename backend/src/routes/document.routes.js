const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");
const {
  uploadDocument,
  getDocuments,
  getDocument,
  removeDocument,
} = require("../controllers/document.controller");

const router = express.Router();

router.post("/upload", protect, upload.single("pdf"), uploadDocument);
router.get("/",        protect, getDocuments);
router.get("/:id",     protect, getDocument);
router.delete("/:id",  protect, removeDocument);

module.exports = router;
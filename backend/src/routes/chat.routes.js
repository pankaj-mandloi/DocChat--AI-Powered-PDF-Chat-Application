const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const { chat, getHistory, clearHistory } = require("../controllers/chat.controller");

const router = express.Router();

router.post("/",                   protect, chat);
router.get("/history/:docIds",     protect, getHistory);
router.delete("/history/:docIds",  protect, clearHistory);

module.exports = router;
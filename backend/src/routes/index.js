const express = require("express");
const router = express.Router();

router.use("/auth",      require("./auth.routes"));
router.use("/documents", require("./document.routes"));
router.use("/chat",      require("./chat.routes"));

module.exports = router;
require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const connectDB = require("./src/config/db");
const routes = require("./src/routes/index");
const { errorHandler } = require("./src/middleware/error.middleware");

const app = express();

connectDB();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: "Too many requests, please try again later." },
});

app.use(cors({
  origin: process.env.FRONTEND_URL || "https://docchat-frontend-6p2p.onrender.com",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/api", limiter);

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "DocChat API running" });
});

app.use("/api", routes);

// Global error handler — must be last
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`DocChat server running on port ${PORT}`);
});
const express = require("express");
const multer = require("multer");
const cors = require("cors");
require("dotenv").config();

const documentRoutes = require("./routes/documentRoutes");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
  }),
);
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("Junnu API is running!");
});
app.get("/api/documents/test", (req, res) => {
  res.json({ success: true, message: "Document routes are reachable!" });
});

// Document routes
app.use("/api/documents", documentRoutes);

// Handle upload and other middleware errors
app.use((error, req, res, next) => {
  console.error("API Error:", error.message);

  res.status(error instanceof multer.MulterError ? 400 : 400).json({
    success: false,
    message: error.message || "Something went wrong.",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Junnu server running on port ${PORT}`);
});

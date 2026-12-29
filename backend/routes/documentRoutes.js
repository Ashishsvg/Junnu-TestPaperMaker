const express = require("express");

const upload = require("../middleware/uploadMiddleware");
const { uploadDocument } = require("../controllers/documentController");

const router = express.Router();

router.post("/upload", upload.single("document"), uploadDocument);
router.get("/upload", (req, res) => {
  res.json({
    success: true,
    message: "Upload route exists!",
  });
});

module.exports = router;

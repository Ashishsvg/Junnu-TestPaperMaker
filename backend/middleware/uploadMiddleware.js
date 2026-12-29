const multer = require("multer");
const path = require("path");

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 10 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (extension === ".docx") {
      cb(null, true);
    } else {
      cb(new Error("Only DOCX files are allowed."));
    }
  },
});

module.exports = upload;

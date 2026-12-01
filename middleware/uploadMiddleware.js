const fs = require("fs");
const multer = require("multer");
const path = require("path");

const uploadDir = path.join(__dirname, "..", "uploads");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    },
});

const fileFilter = (req, file, cb) => {
    const allowedExt = /\.(jpeg|jpg|png)$/i;
    const allowedMime = /^image\/(jpeg|jpg|png)$/i;

    const extname = allowedExt.test(path.extname(file.originalname));
    const mimetype = allowedMime.test(file.mimetype);

    if (extname && mimetype) {
        cb(null, true);
    } else {
        const err = new Error("Hanya file JPG, JPEG, dan PNG yang diperbolehkan.");
        err.status = 400;
        cb(err);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024,
    },
});

module.exports = upload;

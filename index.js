require("dotenv").config();
const express = require("express");
const path = require("path");
const multer = require("multer");
const connectDB = require("./config/db");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
    res.status(200).json({
        message: "API Perpustakaan Komik berjalan.",
    });
});

app.use("/api", apiRoutes);

app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: "Gagal mengunggah file.",
            error: err.message,
        });
    }

    if (err) {
        return res.status(err.status || 500).json({
            message: err.message || "Terjadi kesalahan pada server.",
        });
    }

    next();
});

async function startServer() {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

if (require.main === module) {
    startServer();
}

module.exports = app;


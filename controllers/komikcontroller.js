const fs = require("fs");
const path = require("path");
const { Komik, Penulis, Genre } = require("../models");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

const komikInclude = [
    {
        model: Penulis,
        as: "penulis",
        attributes: ["id", "nama"],
    },
    {
        model: Genre,
        as: "genre",
        attributes: ["id", "nama"],
        through: { attributes: [] },
    },
];

function removeUploadedFile(filename) {
    if (!filename) return;
    const filePath = path.join(UPLOAD_DIR, filename);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
}

function badRequest(message) {
    const err = new Error(message);
    err.status = 400;
    return err;
}

function parseTahunTerbit(tahunTerbit) {
    const parsed = Number(tahunTerbit);
    if (!Number.isInteger(parsed)) {
        throw badRequest("Tahun terbit harus berupa angka.");
    }
    return parsed;
}

function parseGenreIds(genreIds) {
    if (genreIds === undefined || genreIds === null) {
        return null;
    }

    let rawIds;
    if (Array.isArray(genreIds)) {
        rawIds = genreIds;
    } else if (typeof genreIds === "number") {
        rawIds = [genreIds];
    } else if (typeof genreIds === "string") {
        const trimmed = genreIds.trim();
        if (!trimmed) {
            return [];
        }
        if (trimmed.startsWith("[")) {
            try {
                const parsed = JSON.parse(trimmed);
                if (!Array.isArray(parsed)) {
                    throw badRequest("Format genre_ids tidak valid.");
                }
                rawIds = parsed;
            } catch {
                throw badRequest("Format genre_ids tidak valid.");
            }
        } else {
            rawIds = trimmed.split(",").map((item) => item.trim()).filter(Boolean);
        }
    } else {
        throw badRequest("Format genre_ids tidak valid.");
    }

    const numericIds = rawIds.map((id) => Number(id));
    if (numericIds.some((id) => !Number.isInteger(id) || id <= 0)) {
        throw badRequest("Format genre_ids tidak valid.");
    }

    return [...new Set(numericIds)];
}

async function resolveGenres(genreIds) {
    const parsedIds = parseGenreIds(genreIds);
    if (parsedIds === null) {
        return null;
    }
    if (parsedIds.length === 0) {
        return [];
    }

    const genres = await Genre.findAll({
        where: { id: parsedIds },
    });

    if (genres.length !== parsedIds.length) {
        throw badRequest("Beberapa genre tidak ditemukan.");
    }

    return genres;
}

async function getAll(req, res) {
    try {
        const komikList = await Komik.findAll({
            include: komikInclude,
        });

        return res.status(200).json({
            message: "Berhasil mengambil data komik.",
            data: komikList,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat mengambil data komik.",
            error: error.message,
        });
    }
}

async function create(req, res) {
    try {
        const {
            judul,
            penulis_id,
            sinopsis,
            tahun_terbit,
            genre_ids,
        } = req.body || {};

        const targetPenulisId = penulis_id ?? req.user?.id;

        if (!judul || !targetPenulisId || !sinopsis || tahun_terbit === undefined || tahun_terbit === "") {
            removeUploadedFile(req.file?.filename);
            return res.status(400).json({
                message: "Judul, penulis_id, sinopsis, dan tahun_terbit harus diisi.",
            });
        }

        const parsedTahunTerbit = parseTahunTerbit(tahun_terbit);

        // Cek penulis
        const dataPenulis = await Penulis.findByPk(targetPenulisId);
        if (!dataPenulis) {
            removeUploadedFile(req.file?.filename);
            return res.status(404).json({
                message: "Penulis tidak ditemukan.",
            });
        }

        // Validasi genre sebelum membuat data komik
        const genres = await resolveGenres(genre_ids);

        // Ambil nama file gambar
        const gambar = req.file ? req.file.filename : null;

        // Buat komik
        const newKomik = await Komik.create({
            judul,
            penulis_id: dataPenulis.id,
            sinopsis,
            tahun_terbit: parsedTahunTerbit,
            gambar,
        });

        // Tambahkan relasi genre
        if (genres !== null) {
            await newKomik.setGenre(genres);
        }

        // Ambil kembali data komik beserta relasinya
        const result = await Komik.findByPk(newKomik.id, {
            include: komikInclude,
        });

        return res.status(201).json({
            message: "Komik berhasil ditambahkan.",
            data: result,
        });
    } catch (error) {
        removeUploadedFile(req.file?.filename);
        if (error.status === 400) {
            return res.status(400).json({
                message: error.message,
            });
        }
        return res.status(500).json({
            message: "Terjadi kesalahan saat menambahkan komik.",
            error: error.message,
        });
    }
}

async function update(req, res) {
    try {
        const { id } = req.params;
        const { judul, penulis_id, sinopsis, tahun_terbit, genre_ids } = req.body || {};

        const komik = await Komik.findByPk(id);
        if (!komik) {
            removeUploadedFile(req.file?.filename);
            return res.status(404).json({
                message: "Komik tidak ditemukan.",
            });
        }

        let targetPenulisId = komik.penulis_id;
        if (penulis_id !== undefined && penulis_id !== "") {
            const dataPenulis = await Penulis.findByPk(penulis_id);
            if (!dataPenulis) {
                removeUploadedFile(req.file?.filename);
                return res.status(404).json({
                    message: "Penulis tidak ditemukan.",
                });
            }
            targetPenulisId = dataPenulis.id;
        }

        const targetTahunTerbit =
            tahun_terbit !== undefined && tahun_terbit !== ""
                ? parseTahunTerbit(tahun_terbit)
                : komik.tahun_terbit;

        const genres = await resolveGenres(genre_ids);
        const oldGambar = komik.gambar;
        const newGambar = req.file ? req.file.filename : oldGambar;

        await komik.update({
            judul: judul ?? komik.judul,
            penulis_id: targetPenulisId,
            sinopsis: sinopsis ?? komik.sinopsis,
            tahun_terbit: targetTahunTerbit,
            gambar: newGambar,
        });

        if (req.file && oldGambar && oldGambar !== req.file.filename) {
            removeUploadedFile(oldGambar);
        }

        if (genres !== null) {
            await komik.setGenre(genres);
        }

        const result = await Komik.findByPk(id, {
            include: komikInclude,
        });

        return res.status(200).json({
            message: "Komik berhasil diperbarui.",
            data: result,
        });
    } catch (error) {
        removeUploadedFile(req.file?.filename);
        if (error.status === 400) {
            return res.status(400).json({
                message: error.message,
            });
        }
        return res.status(500).json({
            message: "Terjadi kesalahan saat memperbarui komik.",
            error: error.message,
        });
    }
}

async function remove(req, res) {
    try {
        const { id } = req.params;
        const komik = await Komik.findByPk(id);
        if (!komik) {
            return res.status(404).json({
                message: "Komik tidak ditemukan.",
            });
        }

        const oldGambar = komik.gambar;
        await komik.setGenre([]);
        await komik.destroy();
        removeUploadedFile(oldGambar);

        return res.status(200).json({
            message: "Komik berhasil dihapus.",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat menghapus komik.",
            error: error.message,
        });
    }
}

module.exports = {
    getAll,
    create,
    update,
    remove,
};

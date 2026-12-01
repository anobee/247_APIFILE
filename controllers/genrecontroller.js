const { Genre, Komik } = require("../models");

async function getAll(req, res) {
    try {
        const genres = await Genre.findAll();
        return res.status(200).json({
            message: "Berhasil mengambil data genre.",
            data: genres,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat mengambil data genre.",
            error: error.message,
        });
    }
}

async function create(req, res) {
    try {
        const { nama, deskripsi } = req.body || {};
        if (!nama || !deskripsi) {
            return res.status(400).json({
                message: "Nama dan deskripsi genre harus diisi.",
            });
        }

        const existingGenre = await Genre.findOne({ where: { nama } });
        if (existingGenre) {
            return res.status(409).json({
                message: "Genre sudah ada.",
            });
        }

        const newGenre = await Genre.create({ nama, deskripsi });
        return res.status(201).json({
            message: "Genre berhasil dibuat.",
            data: newGenre,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat membuat genre.",
            error: error.message,
        });
    }
}

async function update(req, res) {
    try {
        const { id } = req.params;
        const { nama, deskripsi } = req.body || {};

        const existingGenre = await Genre.findByPk(id);
        if (!existingGenre) {
            return res.status(404).json({
                message: "Genre tidak ditemukan.",
            });
        }

        if ((nama !== undefined && !nama) || (deskripsi !== undefined && !deskripsi)) {
            return res.status(400).json({
                message: "Nama dan deskripsi genre tidak boleh kosong.",
            });
        }

        if (nama && nama !== existingGenre.nama) {
            const duplicateGenre = await Genre.findOne({ where: { nama } });
            if (duplicateGenre) {
                return res.status(409).json({
                    message: "Genre sudah ada.",
                });
            }
        }

        await existingGenre.update({
            nama: nama ?? existingGenre.nama,
            deskripsi: deskripsi ?? existingGenre.deskripsi,
        });

        return res.status(200).json({
            message: "Genre berhasil diperbarui.",
            data: existingGenre,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat memperbarui genre.",
            error: error.message,
        });
    }
}

async function remove(req, res) {
    try {
        const { id } = req.params;
        const existingGenre = await Genre.findByPk(id, {
            include: [{ model: Komik, as: "komik" }],
        });

        if (!existingGenre) {
            return res.status(404).json({
                message: "Genre tidak ditemukan.",
            });
        }

        if (existingGenre.komik && existingGenre.komik.length > 0) {
            return res.status(400).json({
                message: "Genre tidak dapat dihapus karena masih terkait dengan komik.",
            });
        }

        await existingGenre.destroy();
        return res.status(200).json({
            message: "Genre berhasil dihapus.",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat menghapus genre.",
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

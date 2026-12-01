const db =  require("../models");
const genre = db.genre;
const komik = db.komik;

async function getAllGenre(req, res) {
    try {
        const genres = await genre.findAll();
        return res.status(200).json
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat mengambil data genre.",
            error: error.message
        });
    }
}

async function create(req, res) {
    try {
        const { nama } = req.body;
        if (!nama) {
            return res.status(400).json({
                message: "Nama genre harus diisi."
            });
        }

        const existingGenre = await genre.findOne({where: { nama }});
        if (existingGenre) {
            return res.status(409).json({
                message: "Genre sudah ada."
            });
        }

        const genre = await genre.create({ nama, deskripsi});
        return res.status(201).json({
            message: "Genre berhasil dibuat.",
            data: genre
        });
    } catch (error) {
        return res.status(500).json
    }
}

async function update(req, res) {
    try {
        const { id } = req.params;
        const { nama, deskripsi } = req.body;

        const genre = await genre.findByPk(id);
        if (!genre) {
            return res.status(404).json({
                message: "Genre tidak ditemukan."
            });
        }

        await genre.update({ nama, deskripsi });
        return res.status(200).json({
            message: "Genre berhasil diperbarui.",
            data: genre
        });
    } catch (error) {
        return res.status(500).json
    }
}

async function remove(req, res) {
    try {
        const { id } = req.params;
        const genre = await genre.findByPk(id, {include: [{ model: komik, as: "komik" }]});
        if (!genre) {
            return res.status(404).json({
                message: "Genre tidak ditemukan."
            });
        }
        if (genre.komik && genre.komik.length > 0) {
            return res.status(400).json({
                message: "Genre tidak dapat dihapus karena masih berkesinambungan dengan komik, nah mikir kan lu wkwk."
            });
        }
        await genre.destroy();
        return res.status(200).json({
            message: "Genre berhasil dihapus."
        });
    } catch (error) {
        return res.status(500).json
    }
}

module.exports = {
    getAllGenre,
    create,
    update,
    remove
};
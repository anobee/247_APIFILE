
const db = require("../models");

const komik = db.komik;
const penulis = db.penulis;
const genre = db.genre;

async function getAllKomik(req, res) {
    try {
        const komikList = await komik.findAll({
            include: [
                {
                    model: penulis,
                    as: "penulis",
                    attributes: ["id", "nama"]
                },
                {
                    model: genre,
                    as: "genre",
                    attributes: ["id", "nama"]
                }
            ]
        });

        return res.status(200).json({
            message: "Berhasil mengambil data komik.",
            data: komikList
        });

    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat mengambil data komik.",
            error: error.message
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
            genre_ids
        } = req.body;

        // Cek penulis
        const dataPenulis = await penulis.findByPk(penulis_id);

        if (!dataPenulis) {
            return res.status(404).json({
                message: "Penulis tidak ditemukan."
            });
        }

        // Ambil nama file gambar
        const gambar = req.file ? req.file.filename : null;

        // Buat komik
        const newKomik = await komik.create({
            judul,
            penulis_id,
            sinopsis,
            tahun_terbit,
            gambar
        });

        // Tambahkan relasi genre
        if (genre_ids) {
            const parsedGenreIds = Array.isArray(genre_ids)
                ? genre_ids
                : JSON.parse(genre_ids);

            const genres = await genre.findAll({
                where: {
                    id: parsedGenreIds
                }
            });

            if (genres.length !== parsedGenreIds.length) {
                return res.status(400).json({
                    message: "Beberapa genre tidak ditemukan."
                });
            }

            await newKomik.setGenre(genres);
        }

        // Ambil kembali data komik beserta relasinya
        const result = await komik.findByPk(newKomik.id, {
            include: [
                {
                    model: penulis,
                    as: "penulis",
                    attributes: ["id", "nama"]
                },
                {
                    model: genre,
                    as: "genre",
                    attributes: ["id", "nama"]
                }
            ]
        });

        return res.status(201).json({
            message: "Komik berhasil ditambahkan.",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat menambahkan komik.",
            error: error.message
        });
    }
}

async function update(req, res) {
    try {
        const { id } = req.params;
        const { judul, penulis_id, sinopsis, tahun_terbit, genre_ids } = req.body;

        const komik = await Komik.findByPk(id);
        if (!komik) {
            return res.status(404).json({
                message: "Komik tidak ditemukan."
            });
        }

        await komik.update({
            judul,
            penulis_id,
            sinopsis,
            tahun_terbit
        });

        if (genre_ids) {
            const parsedGenreIds = Array.isArray(genre_ids) ? genre_ids : JSON.parse(genre_ids);
            const genres = await Genre.findAll({
                where: { id: parsedGenreIds }
            });
            await komik.setGenre(genres);
        }

        const result = await Komik.findByPk(id, {
            include: [
                {
                    model: Penulis,
                    as: "penulis",
                    attributes: ["id", "nama", "email"]
                },
                {
                    model: Genre,
                    as: "genre",
                    through: { attributes: [] },
                }
            ]
        });
        return res.status(200).json({
            message: "Komik berhasil diperbarui.",
            data: result
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat memperbarui komik.",
            error: error.message
        });
    }
}

async function remove(req, res) {
    try {
        const { id } = req.params;
        const komik = await Komik.findByPk(id);
        if (!komik) {
            return res.status(404).json({
                message: "Komik tidak ditemukan."
            });
        }
        await komik.destroy();
        return res.status(200).json({
            message: "Komik berhasil dihapus."
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat menghapus komik.",
            error: error.message
        });
    }
}

module.exports = {
    getAllKomik,
    create,
    update,
    remove
};
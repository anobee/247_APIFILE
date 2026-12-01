const { Penulis } = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// REGISTER
async function register(req, res) {
    try {
        const { nama, email, password } = req.body || {};

        // Validasi input
        if (!nama || !email || !password) {
            return res.status(400).json({
                message: "Nama, email, dan password harus diisi.",
            });
        }

        // Cek email
        const existingPenulis = await Penulis.findOne({
            where: { email },
        });

        if (existingPenulis) {
            return res.status(409).json({
                message: "Email sudah terdaftar.",
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Simpan data penulis
        const newPenulis = await Penulis.create({
            nama,
            email,
            password: hashedPassword,
        });

        return res.status(201).json({
            message: "Penulis berhasil didaftarkan.",
            data: {
                id: newPenulis.id,
                nama: newPenulis.nama,
                email: newPenulis.email,
            },
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat mendaftar penulis.",
            error: error.message,
        });
    }
}

// LOGIN
async function login(req, res) {
    try {
        const { email, password } = req.body || {};

        // Validasi input
        if (!email || !password) {
            return res.status(400).json({
                message: "Email dan password wajib diisi.",
            });
        }

        // Cari penulis berdasarkan email
        const dataPenulis = await Penulis.findOne({
            where: { email },
        });

        if (!dataPenulis) {
            return res.status(401).json({
                message: "Email atau password salah.",
            });
        }

        // Periksa password
        const validPassword = await bcrypt.compare(
            password,
            dataPenulis.password
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Email atau password salah.",
            });
        }

        // Buat JWT Token
        const token = jwt.sign(
            {
                id: dataPenulis.id,
                nama: dataPenulis.nama,
                email: dataPenulis.email,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1h",
            }
        );

        // Kirim token
        return res.status(200).json({
            message: "Login berhasil.",
            token,
            data: {
                id: dataPenulis.id,
                nama: dataPenulis.nama,
                email: dataPenulis.email,
            },
        });
    } catch (error) {
        return res.status(500).json({
            message: "Terjadi kesalahan saat login.",
            error: error.message,
        });
    }
}

module.exports = {
    register,
    login,
};

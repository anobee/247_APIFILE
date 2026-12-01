module.exports = (sequelize, DataTypes) => {
    const Komik = sequelize.define("Komik", {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        judul: {
            type: DataTypes.STRING,
            allowNull: false, 
        },
        sinopsis: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        tahun_terbit: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        gambar: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        penulis_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
      tableName: "komik",
      timestamps: true,  
    });
    komik.associate = (models) => {
        Komik.belongsTo(models.penulis, {
            foreignKey: "penulis_id",
            as: "penulis",
        });
        Komik.belongsToMany(models.genre, {
            through: "komik_genre",
            foreignKey: "komik_Id",
            otherKey: "genre_Id",
            as: "genre"
        });
    };
    return Komik;
}

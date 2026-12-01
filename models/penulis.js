module.exports = (sequelize, DataTypes) => {
    const penulis = sequelize.define("penulis", {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        nama: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
      tableName: "penulis",
      timestamps: true,
    });
    penulis.associate = (models) => {
        penulis.hasMany(models.komik, {
            foreignKey: "penulis_id",
            as: "komik"
        });
    };
    return penulis;
}

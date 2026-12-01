module.exports = (sequelize, DataTypes) => {
    const Genre = sequelize.define("Genre", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        deskripsi: {
            type: DataTypes.TEXT,
            allowNull: false,
        }},
        {
            tableName: "genre",
            timestamps: true,
        }
    );
    Genre.associate = (models) => {
        Genre.belongsToMany(models.komik, {
            through: "komik_genre",
            foreignKey: "genre_Id",
            otherKey: "komik_Id",
            as: "komik",
        });
    }
    return Genre;
};  
    
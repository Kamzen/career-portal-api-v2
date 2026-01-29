"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class EmployerInformation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User }) {
      // define association here
      this.belongsTo(User, {
        foreignKey: "userId",
        hooks: true,
        onDelete: "CASCADE"
      });
    }
  }
  EmployerInformation.init(
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4
      },
      companyName: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      registrationNumber: {
        type: DataTypes.TEXT
      },
      industry: {
        type: DataTypes.TEXT
      },
      companySize: {
        type: DataTypes.TEXT
      },
      contactNumber: {
        type: DataTypes.TEXT
      },
      website: {
        type: DataTypes.TEXT
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      status: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "active"
      },
      dateCreated: {
        allowNull: false,
        type: DataTypes.DATE
      },
      dateUpdated: {
        allowNull: false,
        type: DataTypes.DATE
      }
    },
    {
      sequelize,
      modelName: "EmployerInformation",
      tableName: "employerInformations",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return EmployerInformation;
};

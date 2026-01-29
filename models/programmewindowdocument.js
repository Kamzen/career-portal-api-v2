"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ProgrammeWindowDocument extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ ProgrammeWindow, LearnerApplicationDocument }) {
      // define association here
      this.belongsTo(ProgrammeWindow, {
        foreignKey: "programmeWindowId",
        as: "programmeWindow"
      });

      this.hasMany(LearnerApplicationDocument, {
        foreignKey: "programmeWindowDocumentId",
        as: "uploadedDocuments"
      });
    }
  }
  ProgrammeWindowDocument.init(
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4
      },
      programmeWindowId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      documentName: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      documentDescription: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      isRequired: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      status: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "active",
        comment: "active, deleted"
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
      modelName: "ProgrammeWindowDocument",
      tableName: "programmeWindowDocuments",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return ProgrammeWindowDocument;
};

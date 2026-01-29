"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class LearnerApplicationDocument extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ LearnerApplication, ProgrammeWindowDocument }) {
      // define association here
      this.belongsTo(LearnerApplication, {
        foreignKey: "learnerApplicationId",
        as: "application"
      });

      this.belongsTo(ProgrammeWindowDocument, {
        foreignKey: "programmeWindowDocumentId",
        as: "requiredDocument"
      });
    }
  }
  LearnerApplicationDocument.init(
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4
      },
      learnerApplicationId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      programmeWindowDocumentId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      documentName: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      documentPath: {
        type: DataTypes.TEXT,
        allowNull: false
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
      modelName: "LearnerApplicationDocument",
      tableName: "learnerApplicationDocuments",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return LearnerApplicationDocument;
};

"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ApplicationQuestion extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ ProgrammeWindow, ApplicationAnswer }) {
      // define association here
      this.belongsTo(ProgrammeWindow, {
        foreignKey: "programmeWindowId",
        as: "programmeWindow"
      });

      this.hasMany(ApplicationAnswer, {
        foreignKey: "applicationQuestionId",
        as: "answers"
      });
    }
  }
  ApplicationQuestion.init(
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
      questionText: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      questionType: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "text, textarea, radio, checkbox, select, file, date"
      },
      options: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: "Array of options for radio, checkbox, select types"
      },
      isRequired: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: "Display order of the question"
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
      modelName: "ApplicationQuestion",
      tableName: "applicationQuestions",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return ApplicationQuestion;
};

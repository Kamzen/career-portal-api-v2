"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ApplicationAnswer extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ LearnerApplication, ApplicationQuestion }) {
      // define association here
      this.belongsTo(LearnerApplication, {
        foreignKey: "learnerApplicationId",
        as: "application"
      });

      this.belongsTo(ApplicationQuestion, {
        foreignKey: "applicationQuestionId",
        as: "question"
      });
    }
  }
  ApplicationAnswer.init(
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
      applicationQuestionId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      answerText: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      answerFile: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "File path if question type is file"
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
      modelName: "ApplicationAnswer",
      tableName: "applicationAnswers",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return ApplicationAnswer;
};

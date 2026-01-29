"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("applicationAnswers", {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID
      },
      learnerApplicationId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "learnerApplications",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      applicationQuestionId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "applicationQuestions",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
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
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("applicationAnswers");
  }
};

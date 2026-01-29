"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("applicationQuestions", {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID
      },
      programmeWindowId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "programmeWindows",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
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
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("applicationQuestions");
  }
};

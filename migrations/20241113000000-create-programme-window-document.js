"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("programmeWindowDocuments", {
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
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("programmeWindowDocuments");
  }
};

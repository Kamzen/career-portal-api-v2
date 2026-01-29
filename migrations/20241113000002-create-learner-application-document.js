"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("learnerApplicationDocuments", {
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
      programmeWindowDocumentId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "programmeWindowDocuments",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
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
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("learnerApplicationDocuments");
  }
};

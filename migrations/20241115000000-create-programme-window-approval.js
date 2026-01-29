"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("programmeWindowApprovals", {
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
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      approvalStatus: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "draft, submitted, approved, rejected, published"
      },
      comment: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "User comment for the approval action"
      },
      dateCreated: {
        allowNull: false,
        type: DataTypes.DATE
      },
      dateUpdated: {
        allowNull: true,
        type: DataTypes.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("programmeWindowApprovals");
  }
};

"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("employerApprovals", {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID
      },
      employerId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      approvedBy: {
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
        comment: "approved, rejected, pending"
      },
      comments: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      approvedAt: {
        type: DataTypes.DATE,
        allowNull: true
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
    await queryInterface.dropTable("employerApprovals");
  }
};

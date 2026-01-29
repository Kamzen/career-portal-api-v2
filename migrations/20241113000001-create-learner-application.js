"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("learnerApplications", {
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
      learnerId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      applicationStatus: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "pending",
        comment: "pending, approved, rejected, shortlisted"
      },
      reviewedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      },
      reviewedAt: {
        type: DataTypes.DATE,
        allowNull: true
      },
      reviewComments: {
        type: DataTypes.TEXT,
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
    await queryInterface.dropTable("learnerApplications");
  }
};

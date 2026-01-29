"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("auditLogs", {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      eventType: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "login, registration, password_reset, profile_update, etc."
      },
      eventStatus: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "success",
        comment: "success, failure, pending"
      },
      eventMessage: {
        type: DataTypes.TEXT
      },
      ipAddress: {
        type: DataTypes.TEXT
      },
      userAgent: {
        type: DataTypes.TEXT
      },
      deviceType: {
        type: DataTypes.TEXT
      },
      deviceVendor: {
        type: DataTypes.TEXT
      },
      deviceModel: {
        type: DataTypes.TEXT
      },
      os: {
        type: DataTypes.TEXT
      },
      osVersion: {
        type: DataTypes.TEXT
      },
      browser: {
        type: DataTypes.TEXT
      },
      browserVersion: {
        type: DataTypes.TEXT
      },
      platform: {
        type: DataTypes.TEXT
      },
      appVersion: {
        type: DataTypes.TEXT
      },
      deviceId: {
        type: DataTypes.TEXT
      },
      timezone: {
        type: DataTypes.TEXT
      },
      metadata: {
        type: DataTypes.JSONB
      },
      eventAt: {
        allowNull: false,
        type: DataTypes.DATE
      },
      status: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "active"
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

    // Add indexes for common queries
    await queryInterface.addIndex("auditLogs", ["userId"]);
    await queryInterface.addIndex("auditLogs", ["eventType"]);
    await queryInterface.addIndex("auditLogs", ["eventStatus"]);
    await queryInterface.addIndex("auditLogs", ["eventAt"]);
    await queryInterface.addIndex("auditLogs", ["ipAddress"]);
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("auditLogs");
  }
};

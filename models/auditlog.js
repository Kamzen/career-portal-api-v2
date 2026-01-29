"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class AuditLog extends Model {
    static associate({ User }) {
      this.belongsTo(User, { foreignKey: "userId", as: "user" });
    }
  }

  AuditLog.init(
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4
      },
      userId: {
        allowNull: true, // nullable for events like failed login with unknown email
        type: DataTypes.UUID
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
        type: DataTypes.TEXT,
        comment: "Human-readable description of the event"
      },
      ipAddress: {
        type: DataTypes.TEXT
      },
      userAgent: {
        type: DataTypes.TEXT
      },
      deviceType: {
        type: DataTypes.TEXT,
        comment: "mobile, tablet, desktop, etc."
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
        type: DataTypes.TEXT,
        comment: "web, ios, android, desktop - from X-Platform header"
      },
      appVersion: {
        type: DataTypes.TEXT,
        comment: "Frontend/app version from X-App-Version header"
      },
      deviceId: {
        type: DataTypes.TEXT,
        comment: "Stable client identifier from X-Device-Id header"
      },
      timezone: {
        type: DataTypes.TEXT,
        comment: "Client timezone, e.g., Africa/Johannesburg"
      },
      metadata: {
        type: DataTypes.JSONB,
        comment: "Flexible field for event-specific data"
      },
      eventAt: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      },
      status: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "active"
      },
      dateCreated: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      },
      dateUpdated: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      }
    },
    {
      sequelize,
      modelName: "AuditLog",
      tableName: "auditLogs",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated",
      indexes: [
        {
          fields: ["userId"]
        },
        {
          fields: ["eventType"]
        },
        {
          fields: ["eventStatus"]
        },
        {
          fields: ["eventAt"]
        },
        {
          fields: ["ipAddress"]
        }
      ]
    }
  );

  return AuditLog;
};

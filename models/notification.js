"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Notification extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User }) {
      // define association here
      this.belongsTo(User, {
        foreignKey: "recipientId",
        as: "recipient"
      });

      this.belongsTo(User, {
        foreignKey: "senderId",
        as: "sender"
      });
    }
  }
  Notification.init(
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4
      },
      recipientId: {
        type: DataTypes.UUID,
        allowNull: true,
        comment: "User ID of recipient. Null for notifications visible to all admins"
      },
      senderId: {
        type: DataTypes.UUID,
        allowNull: true
      },
      notificationType: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "employer_registration, programme_window_approval, application_comment"
      },
      title: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      referenceId: {
        type: DataTypes.UUID,
        allowNull: true,
        comment: "ID of the related entity (employerId, programmeWindowId, applicationCommentId)"
      },
      referenceType: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Type of reference: User, ProgrammeWindow, ApplicationComment"
      },
      isRead: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      readAt: {
        type: DataTypes.DATE,
        allowNull: true
      },
      actionUrl: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "URL to navigate to when notification is clicked"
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
      modelName: "Notification",
      tableName: "notifications",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return Notification;
};

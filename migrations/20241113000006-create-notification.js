"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("notifications", {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID
      },
      recipientId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        comment: "User ID of recipient. Null for notifications visible to all admins"
      },
      senderId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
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
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("notifications");
  }
};

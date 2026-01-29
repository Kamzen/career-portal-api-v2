"use strict";
const { Model } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, DataTypes) => {
  class ProgrammeWindowApproval extends Model {
    static associate(models) {
      ProgrammeWindowApproval.belongsTo(models.ProgrammeWindow, {
        foreignKey: "programmeWindowId",
        as: "programmeWindow"
      });
      ProgrammeWindowApproval.belongsTo(models.User, {
        foreignKey: "userId",
        as: "user"
      });
    }
  }
  ProgrammeWindowApproval.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4
      },
      programmeWindowId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false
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
        type: DataTypes.DATE
        // allowNull intentionally omitted; Sequelize will handle this as createdAt
      },
      dateUpdated: {
        type: DataTypes.DATE
        // allowNull intentionally omitted; Sequelize will handle this as updatedAt
      }
    },
    {
      sequelize,
      modelName: "ProgrammeWindowApproval",
      tableName: "programmeWindowApprovals",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return ProgrammeWindowApproval;
};

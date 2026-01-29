"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class EmployerApproval extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User }) {
      // define association here
      this.belongsTo(User, {
        foreignKey: "employerId",
        as: "employer"
      });

      this.belongsTo(User, {
        foreignKey: "approvedBy",
        as: "approver"
      });
    }
  }
  EmployerApproval.init(
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4
      },
      employerId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      approvedBy: {
        type: DataTypes.UUID,
        allowNull: false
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
    },
    {
      sequelize,
      modelName: "EmployerApproval",
      tableName: "employerApprovals",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return EmployerApproval;
};

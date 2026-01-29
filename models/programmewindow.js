"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ProgrammeWindow extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({
      User,
      Programme,
      ProgrammeWindowDocument,
      LearnerApplication,
      ApplicationQuestion,
      ProgrammeWindowApproval
    }) {
      // define association here
      this.belongsTo(User, {
        foreignKey: "userId",
        as: "user"
      });

      this.belongsTo(Programme, {
        foreignKey: "programmeId",
        as: "programme"
      });

      this.hasMany(ProgrammeWindowDocument, {
        foreignKey: "programmeWindowId",
        as: "requiredDocuments"
      });

      this.hasMany(LearnerApplication, {
        foreignKey: "programmeWindowId",
        as: "applications"
      });

      this.hasMany(ApplicationQuestion, {
        foreignKey: "programmeWindowId",
        as: "questions"
      });

      this.hasMany(ProgrammeWindowApproval, {
        foreignKey: "programmeWindowId",
        as: "approvalHistory"
      });
    }
  }
  ProgrammeWindow.init(
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4
      },
      programmeId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      programmeWindowName: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      openDate: {
        type: DataTypes.DATE,
        allowNull: false
      },
      closeDate: {
        type: DataTypes.DATE,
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
    },
    {
      sequelize,
      modelName: "ProgrammeWindow",
      tableName: "programmeWindows",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return ProgrammeWindow;
};

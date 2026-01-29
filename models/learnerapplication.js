"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class LearnerApplication extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({
      User,
      ProgrammeWindow,
      LearnerApplicationDocument,
      ApplicationComment,
      ApplicationAnswer
    }) {
      // define association here
      this.belongsTo(ProgrammeWindow, {
        foreignKey: "programmeWindowId",
        as: "programmeWindow"
      });

      this.belongsTo(User, {
        foreignKey: "learnerId",
        as: "learner"
      });

      this.belongsTo(User, {
        foreignKey: "reviewedBy",
        as: "reviewer"
      });

      this.hasMany(LearnerApplicationDocument, {
        foreignKey: "learnerApplicationId",
        as: "documents"
      });

      this.hasMany(ApplicationComment, {
        foreignKey: "learnerApplicationId",
        as: "comments"
      });

      this.hasMany(ApplicationAnswer, {
        foreignKey: "learnerApplicationId",
        as: "answers"
      });
    }
  }
  LearnerApplication.init(
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4
      },
      programmeWindowId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      learnerId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      applicationStatus: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "pending",
        comment: "pending, approved, rejected, shortlisted"
      },
      reviewedBy: {
        type: DataTypes.UUID,
        allowNull: true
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
    },
    {
      sequelize,
      modelName: "LearnerApplication",
      tableName: "learnerApplications",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return LearnerApplication;
};

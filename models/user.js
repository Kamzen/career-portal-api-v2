"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({
      TertiaryEducation,
      BasicEducation,
      ProfessionalSkill,
      Address,
      CertificateAndTraning,
      Document,
      EmployerFilter,
      LearnerProgramme,
      StudentInformation,
      ProgrammeWindow,
      EmployerInformation,
      EmployerApproval,
      LearnerApplication,
      ApplicationComment,
      Notification,
      ProgrammeWindowApproval,
      AuditLog
    }) {
      // define association here

      this.hasOne(StudentInformation, {
        foreignKey: "userId",
        as: "studentInformation",
        hooks: true,
        onDelete: "CASCADE"
      });

      this.hasOne(EmployerInformation, {
        foreignKey: "userId",
        as: "employerInformation",
        hooks: true,
        onDelete: "CASCADE"
      });

      this.hasOne(Address, {
        foreignKey: "userId",
        as: "studentAddress"
      });

      this.hasOne(BasicEducation, {
        foreignKey: "userId",
        as: "basicEducation"
      });

      this.hasMany(TertiaryEducation, {
        foreignKey: "userId",
        as: "tertiaryEducation"
      });

      this.hasMany(ProfessionalSkill, {
        foreignKey: "userId",
        as: "skills"
      });

      this.hasMany(CertificateAndTraning, {
        foreignKey: "userId",
        as: "certificates"
      });
      this.hasMany(Document, {
        foreignKey: "userId",
        as: "attachments"
      });

      this.hasMany(LearnerProgramme, {
        foreignKey: "userId",
        as: "studentProgrammes"
      });

      this.hasMany(EmployerFilter, {
        foreignKey: "userId",
        as: "filters"
      });

      this.hasMany(ProgrammeWindow, {
        foreignKey: "userId",
        as: "programmeWindows"
      });

      this.hasMany(ProgrammeWindowApproval, {
        foreignKey: "userId",
        as: "programmeWindowApprovals"
      });

      this.hasMany(EmployerApproval, {
        foreignKey: "employerId",
        as: "approvals"
      });

      this.hasMany(EmployerApproval, {
        foreignKey: "approvedBy",
        as: "approvalsGiven"
      });

      this.hasMany(LearnerApplication, {
        foreignKey: "learnerId",
        as: "applications"
      });

      this.hasMany(LearnerApplication, {
        foreignKey: "reviewedBy",
        as: "reviewedApplications"
      });

      this.hasMany(ApplicationComment, {
        foreignKey: "userId",
        as: "applicationComments"
      });

      this.hasMany(Notification, {
        foreignKey: "recipientId",
        as: "notifications"
      });

      this.hasMany(Notification, {
        foreignKey: "senderId",
        as: "sentNotifications"
      });

      this.hasMany(AuditLog, {
        foreignKey: "userId",
        as: "auditLogs"
      });
    }
  }
  User.init(
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4
      },
      firstName: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: ""
      },
      lastName: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: ""
      },
      middleName: {
        type: DataTypes.TEXT
      },
      email: {
        type: DataTypes.TEXT,
        allowNull: false,
        unique: true
      },
      password: {
        type: DataTypes.TEXT,
      },
      userType: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      profileProgress: {
        type: DataTypes.TEXT
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      isEmailConfirmed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      emailVerificationCode: {
        type: DataTypes.TEXT
      },
      emailVerificationExpires: {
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
    },
    {
      sequelize,
      modelName: "User",
      tableName: "users",
      timestamps: true,
      createdAt: "dateCreated",
      updatedAt: "dateUpdated"
    }
  );
  return User;
};

"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable("employerInformations", {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID
      },
      companyName: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      registrationNumber: {
        type: DataTypes.TEXT
      },
      industry: {
        type: DataTypes.TEXT
      },
      companySize: {
        type: DataTypes.TEXT
      },
      contactNumber: {
        type: DataTypes.TEXT
      },
      website: {
        type: DataTypes.TEXT
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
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
  },
  async down(queryInterface, DataTypes) {
    await queryInterface.dropTable("employerInformations");
  }
};

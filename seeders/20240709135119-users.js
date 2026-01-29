"use strict";
const { v4: uuidv4 } = require("uuid");
const bcryptjs = require("bcryptjs");
const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "../config/config.env")
});

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add seed commands here.
     *
     * Example:
     * await queryInterface.bulkInsert('People', [{
     *   name: 'John Doe',
     *   isBetaMember: false
     * }], {});
     */

    const adminId = uuidv4();
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      throw new Error("ADMIN_EMAIL or ADMIN_PASSWORD missing in config.env");
    }

    await queryInterface.bulkInsert(
      "users",
      [
        {
          id: adminId,
          firstName: "ICT",
          lastName: "Admin",
          email: adminEmail,
          password: await bcryptjs.hash(
            adminPassword,
            await bcryptjs.genSalt(10)
          ),
          userType: 'admin',
          isEmailConfirmed: true,
          isActive: true,
          profileProgress: 0,
          dateCreated: new Date(),
          dateUpdated: new Date()
        }
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  }
};

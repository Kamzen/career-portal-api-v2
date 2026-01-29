"use strict";
const { v4: uuidv4 } = require("uuid");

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

    // Get the admin user ID
    const [adminUser] = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE email = 'devsupport@fasset.org.za' LIMIT 1;`
    );

    if (adminUser.length === 0) {
      throw new Error('Admin user not found. Please run user seeder first.');
    }

    const adminUserId = adminUser[0].id;

    await queryInterface.bulkInsert(
      "employerInformations",
      [
        {
          id: uuidv4(),
          companyName: "FASSET",
          industry: "Finance And Accounting Sector",
          companySize: "130",
          contactNumber: "087 821 2680",
          website: "https://www.fasset.org.za/",
          userId: adminUserId,
          status: "active",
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
    await queryInterface.bulkDelete('employerInformations', {
      companyName: 'FASSET'
    }, {});
  }
};

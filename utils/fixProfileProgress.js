const {
  User,
  StudentInformation,
  Address,
  BasicEducation,
  Document,
  sequelize
} = require("../models");

/**
 * Recalculates and fixes profile progress for all existing users
 * based on the current completion criteria:
 * - Basic information: 20%
 * - Address: 20%
 * - Basic education: 20%
 * - Documents (Matric Certificate, Id Document, CV): 40% total
 */
async function fixProfileProgress() {
  const t = await sequelize.transaction();

  try {
    // Get all student users
    const users = await User.findAll({
      where: { userType: "student" },
      include: [
        {
          model: StudentInformation,
          as: "studentInformation"
        },
        {
          model: Address,
          as: "studentAddress"
        },
        {
          model: BasicEducation,
          as: "basicEducation"
        },
        {
          model: Document,
          as: "attachments"
        }
      ],
      transaction: t
    });

    console.log(`Found ${users.length} student users to check`);

    const requiredDocs = ["Matric Certificate", "Id Document", "CV"];
    let updatedCount = 0;

    for (const user of users) {
      let correctProgress = 0;

      // Check basic information (20%)
      if (user.studentInformation && user.studentInformation.completed) {
        correctProgress += 20;
      }

      // Check address (20%)
      if (user.studentAddress) {
        correctProgress += 20;
      }

      // Check basic education (20%)
      if (user.basicEducation) {
        correctProgress += 20;
      }

      // Check required documents (40% total: 13% + 13% + 14%)
      if (user.attachments && user.attachments.length > 0) {
        const uploadedRequiredDocs = user.attachments.filter((doc) =>
          requiredDocs.includes(doc.documentName)
        );

        const docCount = Math.min(uploadedRequiredDocs.length, 3);
        if (docCount === 1) correctProgress += 13;
        if (docCount === 2) correctProgress += 26; // 13 + 13
        if (docCount >= 3) correctProgress += 40; // 13 + 13 + 14
      }

      // Update if progress is different
      if (user.profileProgress !== correctProgress) {
        await user.update(
          { profileProgress: correctProgress },
          { transaction: t }
        );
        updatedCount++;
        console.log(
          `Updated user ${user.email}: ${user.profileProgress}% -> ${correctProgress}%`
        );
      }
    }

    await t.commit();

    console.log(`\nProfile progress fix completed!`);
    console.log(`Total users checked: ${users.length}`);
    console.log(`Users updated: ${updatedCount}`);
    console.log(`Users unchanged: ${users.length - updatedCount}`);

    return {
      success: true,
      totalChecked: users.length,
      updated: updatedCount,
      unchanged: users.length - updatedCount
    };
  } catch (error) {
    await t.rollback();
    console.error("Error fixing profile progress:", error);
    throw error;
  }
}

module.exports = { fixProfileProgress };

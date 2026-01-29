/**
 * EmployerController - Handles employer operations.
 * @module controllers/EmployerController
 */
const {
  User,
  EmployerInformation,
  ProgrammeWindow,
  Programme,
  EmployerApproval,
  LearnerApplication,
  sequelize
} = require("../models");
const { ApiResp, ApiError } = require("../utils/Response");
const sendEmail = require("../utils/sendEmail");
const { generateJWT } = require("../utils/Helper");
const {
  employerApprovedTemplate,
  employerRejectedTemplate,
  employerPasswordSetupTemplate,
  passwordResetTemplate
} = require("../utils/emailTemplates");
const { logAuditEvent } = require("../utils/auditLogger");

const EmployerController = {
  /**
   * Add employer user endpoint
   */
  addEmployerUser: async (req, res, next) => {
    let transaction;
    try {
      const { email } = req.body;

      const user = await User.findOne({ where: { email } });
      if (user) {
        return res.status(409).json(ApiResp("User email already exists"));
      }

      const payload = { ...req.body, userType: "employer" };

      // Start transaction for all DB changes
      transaction = await sequelize.transaction();

      let usr = await User.create(payload, { transaction });

      // Update user to mark email as verified and approve the account
      await usr.update(
        {
          isEmailConfirmed: true,
          isActive: true
        },
        { transaction }
      );

      // Create employer approval record
      await EmployerApproval.create(
        {
          employerId: usr.id,
          approvedBy: req.user.id,
          approvalStatus: "approved",
          comments: "Employer added by admin",
          approvedAt: new Date()
        },
        { transaction }
      );

      // Record audit event as part of the same transaction
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "add_employer_user",
          eventStatus: "success",
          eventMessage: `Employer user ${usr.email} created by admin`,
          req,
          metadata: { employerId: usr.id, email: usr.email },
          transaction
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (addEmployerUser, transactional):",
          auditErr
        );
      }

      // Commit DB changes before external side-effects (email)
      await transaction.commit();

      // Generate reset password token that expires in 31 days
      const resetPasswordToken = generateJWT(
        { email: usr.email },
        process.env.JWT_RESET_KEY,
        "31d"
      );

      // Send password setup email
      const emailHtml = employerPasswordSetupTemplate(
        usr.email,
        resetPasswordToken
      );

      await sendEmail({
        email: usr.email,
        subject: "Set Up Your Password | FASSET Career Portal",
        html: emailHtml
      });

      return res
        .status(201)
        .json(
          ApiResp(
            "Employer user created successfully. Password setup email sent.",
            "employer"
          )
        );
    } catch (e) {
      if (transaction) {
        try {
          await transaction.rollback();
        } catch (rbErr) {
          console.error(
            "Transaction rollback failed (addEmployerUser):",
            rbErr
          );
        }
      }

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "add_employer_user",
          eventStatus: "failure",
          eventMessage: `Failed to create employer user for ${req.body?.email || "unknown"}`,
          req,
          metadata: { email: req.body?.email }
        });
      } catch (auditErr) {
        console.error("Audit log failed (addEmployerUser, failure):", auditErr);
      }

      console.error(e);
      next(e);
    }
  },

  /**
   * Get all employers with pagination
   * @param {number} page - Page number (default: 1)
   * @param {string} search - Search by company name
   * @returns {Object} Paginated list of employers
   */
  getAllEmployers: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = 12;
      const offset = (page - 1) * limit;
      const searchQuery = req.query.search || "";

      const { Op } = require("sequelize");
      const where = { userType: "employer" };
      const employerInformationWhere = {};

      // Add search filter for user fields and company name if provided
      // Split search query into words and search across all fields
      if (searchQuery) {
        const searchWords = searchQuery.trim().split(/\s+/);
        const searchConditions = searchWords.map((word) => ({
          [Op.or]: [
            { email: { [Op.iLike]: `%${word}%` } },
            { firstName: { [Op.iLike]: `%${word}%` } },
            { lastName: { [Op.iLike]: `%${word}%` } },
            sequelize.literal(
              `"employerInformation"."companyName" ILIKE '%${word}%'`
            )
          ]
        }));

        where[Op.and] = searchConditions;
      }

      const { count, rows: employers } = await User.findAndCountAll({
        where,
        attributes: {
          exclude: [
            "password",
            "emailVerificationCode",
            "emailVerificationExpires"
          ]
        },
        include: [
          {
            model: EmployerInformation,
            as: "employerInformation",
            attributes: {
              exclude: ["status"]
            },
            required: false
          },
          {
            model: EmployerApproval,
            as: "approvals",
            include: [
              {
                model: User,
                as: "approver",
                attributes: ["id", "firstName", "lastName", "email", "userType"]
              }
            ],
            limit: 1,
            order: [["approvedAt", "DESC"]]
          }
        ],
        limit: limit,
        offset: offset,
        order: [["dateCreated", "DESC"]],
        subQuery: false
      });

      const totalPages = Math.ceil(count / limit);

      return res.status(200).json(
        ApiResp("Employers retrieved successfully", "data", {
          employers: employers,
          pagination: {
            currentPage: page,
            totalPages: totalPages,
            totalItems: count,
            itemsPerPage: limit,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
          }
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get employer by ID with approval information
   * @param {string} employerId - Employer user ID
   * @returns {Object} Employer details with approval history
   */
  getEmployerById: async (req, res, next) => {
    try {
      const { employerId } = req.params;

      const employer = await User.findOne({
        where: { id: employerId, userType: "employer" },
        attributes: {
          exclude: [
            "password",
            "emailVerificationCode",
            "emailVerificationExpires"
          ]
        },
        include: [
          {
            model: EmployerInformation,
            as: "employerInformation",
            attributes: {
              exclude: ["status"]
            }
          },
          {
            model: EmployerApproval,
            as: "approvals",
            include: [
              {
                model: User,
                as: "approver",
                attributes: ["id", "firstName", "lastName", "email", "userType"]
              }
            ],
            limit: 1,
            order: [["approvedAt", "DESC"]]
          }
        ]
      });

      if (!employer) {
        throw new ApiError("Employer not found", 404);
      }

      // Calculate statistics
      const { Op } = require("sequelize");
      const currentDate = new Date();

      // Total number of windows posted by employer
      const totalWindows = await ProgrammeWindow.count({
        where: {
          userId: employerId,
          status: "active"
        }
      });

      // Total number of open windows (where current date is between openDate and closeDate)
      const totalOpenWindows = await ProgrammeWindow.count({
        where: {
          userId: employerId,
          status: "active",
          openDate: { [Op.lte]: currentDate },
          closeDate: { [Op.gte]: currentDate }
        }
      });

      // Total applicants received across all windows
      const totalApplicants = await LearnerApplication.count({
        include: [
          {
            model: ProgrammeWindow,
            as: "programmeWindow",
            where: {
              userId: employerId,
              status: "active"
            },
            attributes: []
          }
        ]
      });

      // Add statistics to employer data
      const employerData = employer.toJSON ? employer.toJSON() : employer;
      employerData.statistics = {
        totalWindows,
        totalOpenWindows,
        totalApplicants
      };

      return res
        .status(200)
        .json(
          ApiResp("Employer retrieved successfully", "employer", employerData)
        );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get all programme windows by employer ID
   * @param {string} employerId - Employer user ID
   * @returns {Object} List of programme windows created by the employer
   */
  getWindowsByEmployerId: async (req, res, next) => {
    try {
      const { employerId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = 12;
      const offset = (page - 1) * limit;

      // Verify employer exists
      const employer = await User.findOne({
        where: { id: employerId, userType: "employer" }
      });

      if (!employer) {
        throw new ApiError("Employer not found", 404);
      }

      const { count, rows: windows } = await ProgrammeWindow.findAndCountAll({
        where: { userId: employerId },
        include: [
          {
            model: Programme,
            as: "programme",
            attributes: ["id", "title", "description", "duration"]
          },
          {
            model: User,
            as: "user",
            attributes: ["id", "firstName", "lastName", "email"],
            include: [
              {
                model: EmployerInformation,
                as: "employerInformation",
                attributes: ["companyName", "industry"]
              }
            ]
          }
        ],
        limit: limit,
        offset: offset,
        order: [["dateCreated", "DESC"]]
      });

      const totalPages = Math.ceil(count / limit);

      return res.status(200).json(
        ApiResp("Programme windows retrieved successfully", "data", {
          windows: windows,
          employer: {
            id: employer.id,
            firstName: employer.firstName,
            lastName: employer.lastName,
            email: employer.email
          },
          pagination: {
            currentPage: page,
            totalPages: totalPages,
            totalItems: count,
            itemsPerPage: limit,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
          }
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Approve employer account
   * @param {string} employerId - Employer user ID
   * @param {string} approvalStatus - approved or rejected
   * @param {string} comments - Optional approval comments
   * @returns {Object} Updated employer with approval details
   */
  approveEmployer: async (req, res, next) => {
    try {
      const { employerId } = req.params;
      const { approvalStatus, comments } = req.body;
      const adminId = req.user.id;

      // Validate approval status
      if (!["approved", "rejected"].includes(approvalStatus)) {
        throw new ApiError(
          "Invalid approval status. Must be 'approved' or 'rejected'",
          400
        );
      }

      // Find employer
      const employer = await User.findOne({
        where: { id: employerId, userType: "employer" }
      });

      if (!employer) {
        throw new ApiError("Employer not found", 404);
      }

      // Check if employer is already approved or rejected
      if (employer.isActive && approvalStatus === "approved") {
        throw new ApiError("Employer is already approved", 400);
      }

      // Get employer information
      const employerInfo = await EmployerInformation.findOne({
        where: { userId: employerId }
      });

      // Update employer status
      await employer.update({
        isActive: approvalStatus === "approved"
      });

      // Create employer approval record
      await EmployerApproval.create({
        employerId: employerId,
        approvedBy: adminId,
        approvalStatus: approvalStatus,
        comments: comments || null,
        approvedAt: new Date()
      });

      // Send email notification to employer
      const emailSubject =
        approvalStatus === "approved"
          ? "Your Employer Account Has Been Approved"
          : "Update on Your Employer Account Application";

      const emailMessage =
        approvalStatus === "approved"
          ? employerApprovedTemplate(
              employer.firstName,
              employer.lastName,
              employerInfo?.companyName || "your company",
              comments
            )
          : employerRejectedTemplate(
              employer.firstName,
              employer.lastName,
              employerInfo?.companyName || "your company",
              comments
            );

      await sendEmail({
        email: employer.email,
        subject: emailSubject,
        html: emailMessage
      });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "employer_approval",
          eventStatus: approvalStatus,
          eventMessage: `Employer ${employer.email} ${approvalStatus} by admin ${req.user?.email || req.user?.id}`,
          req,
          metadata: { employerId, approvalStatus, comments }
        });
      } catch (auditErr) {
        console.error("Audit log failed (approveEmployer):", auditErr);
      }

      return res
        .status(200)
        .json(ApiResp(`Employer ${approvalStatus} successfully`, "employer"));
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Reject employer account
   * @param {string} employerId - Employer user ID
   * @param {string} comments - Optional rejection comments
   * @returns {Object} Rejection confirmation
   */
  rejectEmployer: async (req, res, next) => {
    try {
      const { employerId } = req.params;
      const { comments } = req.body;
      const adminId = req.user.id;

      // Find employer
      const employer = await User.findOne({
        where: { id: employerId, userType: "employer" }
      });

      if (!employer) {
        throw new ApiError("Employer not found", 404);
      }

      // Get employer information
      const employerInfo = await EmployerInformation.findOne({
        where: { userId: employerId }
      });

      // Create employer rejection record
      await EmployerApproval.create({
        employerId: employerId,
        approvedBy: adminId,
        approvalStatus: "rejected",
        comments: comments || null,
        approvedAt: new Date()
      });

      // Send rejection email
      const emailHtml = employerRejectedTemplate(
        employer.firstName,
        employer.lastName,
        employerInfo?.companyName || "your company",
        comments
      );

      await sendEmail({
        email: employer.email,
        subject: "Update on Your Employer Account Application",
        html: emailHtml
      });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "employer_approval",
          eventStatus: "rejected",
          eventMessage: `Employer ${employer.email} rejected by admin ${req.user?.email || req.user?.id}`,
          req,
          metadata: { employerId, comments }
        });
      } catch (auditErr) {
        console.error("Audit log failed (rejectEmployer):", auditErr);
      }

      return res
        .status(200)
        .json(
          ApiResp("Employer application rejected successfully", "employer")
        );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Update employer user and company information
   * @param {string} email - Employer email address
   * @returns {Object} Updated employer details
   */
  updateEmployerUser: async (req, res, next) => {
    try {
      const {
        email,
        firstName,
        lastName,
        contactNumber,
        companyName,
        companyRegistration,
        companySize,
        industry,
        website
      } = req.body;

      if (!email) {
        throw new ApiError("Email is required", 400);
      }

      // Start transaction
      const transaction = await sequelize.transaction();

      try {
        // Find employer by email
        const employer = await User.findOne({
          where: { email, userType: "employer" },
          transaction
        });

        if (!employer) {
          throw new ApiError("Employer not found", 404);
        }

        // Update user information
        const userUpdateData = {
          firstName,
          lastName,
          contactNumber
        };

        await employer.update(userUpdateData, { transaction });

        // Update or create company information
        const companyUpdateData = {
          companyName,
          companyRegistration,
          companySize,
          industry,
          website
        };

        let employerInfo = await EmployerInformation.findOne({
          where: { userId: employer.id },
          transaction
        });

        if (employerInfo) {
          // Update existing company information
          await employerInfo.update(companyUpdateData, { transaction });
        } else {
          // Create new company information
          await EmployerInformation.create(
            {
              userId: employer.id,
              ...companyUpdateData
            },
            { transaction }
          );
        }

        // Commit transaction
        try {
          await logAuditEvent({
            userId: req.user?.id || null,
            eventType: "update_employer",
            eventStatus: "success",
            eventMessage: `Employer ${employer.email} updated by ${req.user?.email || req.user?.id}`,
            req,
            metadata: { employerId: employer.id, email: employer.email },
            transaction
          });
        } catch (auditErr) {
          console.error(
            "Audit log failed (updateEmployerUser, success):",
            auditErr
          );
        }

        // Commit transaction
        await transaction.commit();
        const updatedEmployer = await User.findOne({
          where: { id: employer.id, userType: "employer" },
          attributes: {
            exclude: [
              "password",
              "emailVerificationCode",
              "emailVerificationExpires"
            ]
          },
          include: [
            {
              model: EmployerInformation,
              as: "employerInformation"
            }
          ]
        });

        return res
          .status(200)
          .json(
            ApiResp(
              "Employer information updated successfully",
              "employer",
              updatedEmployer
            )
          );
      } catch (error) {
        // Rollback transaction on error
        await transaction.rollback();
        throw error;
      }
    } catch (e) {
      await transaction.rollback();
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "update_employer",
          eventStatus: "failure",
          eventMessage: `Failed to update employer ${req.body?.email || req.params?.email || "unknown"}`,
          req,
          metadata: { email: req.body?.email, employerId: req.body?.id }
        });
      } catch (auditErr) {
        console.error("Audit log failed (updateEmployerUser):", auditErr);
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Add admin user endpoint
   * Only requires email, firstName, and lastName - creates admin with dummy company information
   */
  addAdmin: async (req, res, next) => {
    try {
      const { email, firstName, lastName } = req.body;

      if (!email) {
        throw new ApiError("Email is required", 400);
      }

      if (!firstName) {
        throw new ApiError("First name is required", 400);
      }

      if (!lastName) {
        throw new ApiError("Last name is required", 400);
      }

      const user = await User.findOne({ where: { email } });
      if (user) {
        return res.status(409).json(ApiResp("User email already exists"));
      }

      // Start transaction
      const transaction = await sequelize.transaction();

      try {
        const payload = {
          email,
          userType: "admin",
          firstName,
          lastName
        };

        let usr = await User.create(payload, { transaction });

        // Update user to mark email as verified
        await usr.update(
          {
            isEmailConfirmed: true,
            isActive: true
          },
          { transaction }
        );

        // Create dummy employer information for admin
        await EmployerInformation.create(
          {
            userId: usr.id,
            companyName: "FASSET Admin",
            industry: "Finance And Accounting Sector",
            companySize: "Large",
            contactNumber: "011 476 8570",
            website: "https://www.fasset.org.za/",
            status: "active"
          },
          { transaction }
        );

        // Create admin approval record
        await EmployerApproval.create(
          {
            employerId: usr.id,
            approvedBy: req.user.id,
            approvalStatus: "approved",
            comments: "Admin user added by system",
            approvedAt: new Date()
          },
          { transaction }
        );

        // Generate reset password token that expires in 31 days
        const resetPasswordToken = generateJWT(
          { email: usr.email, id: usr.id },
          process.env.JWT_RESET_KEY ||
            process.env.JWT_ACCESS_KEY ||
            "reset-secret-key",
          "31d"
        );

        // Send password setup email using standard template
        const emailHtml = passwordResetTemplate(
          usr.firstName,
          usr.lastName,
          resetPasswordToken
        );

        await sendEmail({
          email: usr.email,
          subject: "Set Up Your Password | FASSET Career Portal",
          html: emailHtml
        });

        try {
          await logAuditEvent({
            userId: req.user?.id || null,
            eventType: "add_admin",
            eventStatus: "success",
            eventMessage: `Admin user ${usr.email} created by ${req.user?.email || req.user?.id}`,
            req,
            metadata: { adminId: usr.id, email: usr.email },
            transaction
          });
        } catch (auditErr) {
          console.error("Audit log failed (addAdmin):", auditErr);
        }

        // Commit transaction
        await transaction.commit();

        return res
          .status(201)
          .json(
            ApiResp(
              "Admin user created successfully. Password setup email sent.",
              "admin"
            )
          );
      } catch (error) {
        // Rollback transaction on error
        await transaction.rollback();
        try {
          await logAuditEvent({
            userId: req.user?.id || null,
            eventType: "add_admin",
            eventStatus: "failure",
            eventMessage: `Failed to create admin user for ${email}`,
            req,
            metadata: { email }
          });
        } catch (auditErr) {
          console.error("Audit log failed (addAdmin, failure):", auditErr);
        }
        throw error;
      }
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get all admins with pagination and search
   * @param {number} page - Page number (default: 1)
   * @param {string} search - Search by email, firstName, lastName, or company name
   * @returns {Object} Paginated list of admins
   */
  getAllAdmins: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = 10;
      const offset = (page - 1) * limit;
      const searchQuery = req.query.search || "";

      const { Op } = require("sequelize");
      const where = { userType: "admin" };

      // Add search filter for user fields and company name if provided
      // Split search query into words and search across all fields
      if (searchQuery) {
        const searchWords = searchQuery.trim().split(/\s+/);
        const searchConditions = searchWords.map((word) => ({
          [Op.or]: [
            { email: { [Op.iLike]: `%${word}%` } },
            { firstName: { [Op.iLike]: `%${word}%` } },
            { lastName: { [Op.iLike]: `%${word}%` } },
            sequelize.literal(
              `"employerInformation"."companyName" ILIKE '%${word}%'`
            )
          ]
        }));

        where[Op.and] = searchConditions;
      }

      const { count, rows: admins } = await User.findAndCountAll({
        where,
        attributes: {
          exclude: [
            "password",
            "emailVerificationCode",
            "emailVerificationExpires"
          ]
        },
        include: [
          {
            model: EmployerInformation,
            as: "employerInformation",
            attributes: {
              exclude: ["status"]
            },
            required: false
          },
          {
            model: EmployerApproval,
            as: "approvals",
            include: [
              {
                model: User,
                as: "approver",
                attributes: ["id", "firstName", "lastName", "email", "userType"]
              }
            ],
            limit: 1,
            order: [["approvedAt", "DESC"]]
          }
        ],
        limit: limit,
        offset: offset,
        order: [["dateCreated", "DESC"]],
        subQuery: false
      });

      const totalPages = Math.ceil(count / limit);

      return res.status(200).json(
        ApiResp("Admins retrieved successfully", "data", {
          admins: admins,
          pagination: {
            currentPage: page,
            totalPages: totalPages,
            totalItems: count,
            itemsPerPage: limit,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
          }
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  }
};

module.exports = EmployerController;

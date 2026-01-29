const { Op } = require("sequelize");
const {
  sequelize,
  User,
  StudentInformation,
  Address,
  BasicEducation,
  TertiaryEducation,
  ProfessionalSkill,
  EmployerFilter,
  Document,
  LearnerProgramme,
  Programme,
  CertificateAndTraning,
  EmployerInformation,
  EmployerApproval,
  ProgrammeWindow,
  LearnerApplication,
  LearnerApplicationDocument
} = require("../models");
const {
  generateJWT,
  SESSION_COOKIE_OPTIONS,
  REFRESH_SESSION_COOKIE_OPTIONS,
  verifyJWT
} = require("../utils/Helper");
const { ApiError, ApiResp } = require("../utils/Response");
const bcryptjs = require("bcryptjs");
const sendEmail = require("../utils/sendEmail");
const {
  emailVerificationTemplate,
  passwordResetTemplate,
  employerPendingApprovalTemplate,
  adminEmployerNotificationTemplate,
  welcomeEmailTemplate
} = require("../utils/emailTemplates");
const {
  createEmployerRegistrationNotification
} = require("../utils/notificationHelper");
const { logAuditEvent } = require("../utils/auditLogger");

/**
 * @Athor Themba Makamu
 * @Date 13 June 2023
 * @Time 17:32
 * @controller - controller associated with authentications
 */

const AuthController = {
  signInUser: async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ where: { email: email } });

      if (!user) {
        await logAuditEvent({
          userId: null,
          eventType: "login",
          eventStatus: "failure",
          eventMessage: "Login failed: email not found",
          req,
          metadata: { failureReason: "email_not_found", attemptedEmail: email }
        });
        throw new ApiError("User email don't exist, please register", 404);
      }

      const isValid = await bcryptjs.compare(password, user.password);

      if (!isValid) {
        await logAuditEvent({
          userId: user.id,
          eventType: "login",
          eventStatus: "failure",
          eventMessage: "Login failed: invalid password",
          req,
          metadata: { failureReason: "invalid_password", attemptedEmail: email }
        });
        throw new ApiError("User credentials invalid", 404);
      }

      // Check if email is verified
      if (!user.isEmailConfirmed) {
        await logAuditEvent({
          userId: user.id,
          eventType: "login",
          eventStatus: "failure",
          eventMessage: "Login failed: email not verified",
          req,
          metadata: {
            failureReason: "email_not_verified",
            attemptedEmail: email
          }
        });
        throw new ApiError(
          "Please verify your email before logging in. Check your email for the verification code.",
          403,
          true,
          "EMAIL_NOT_VERIFIED"
        );
      }

      // Check account status
      if (user.status !== "active") {
        if (user.status === "deactivated") {
          await logAuditEvent({
            userId: user.id,
            eventType: "login",
            eventStatus: "failure",
            eventMessage: "Login failed: account deactivated",
            req,
            metadata: {
              failureReason: "account_deactivated",
              attemptedEmail: email
            }
          });
          throw new ApiError(
            "Your account has been deactivated. Please contact support for assistance.",
            403,
            true,
            "ACCOUNT_DEACTIVATED"
          );
        }
        if (user.status === "blocked") {
          await logAuditEvent({
            userId: user.id,
            eventType: "login",
            eventStatus: "failure",
            eventMessage: "Login failed: account blocked",
            req,
            metadata: {
              failureReason: "account_blocked",
              attemptedEmail: email
            }
          });
          throw new ApiError(
            "Your account has been blocked. Please contact support for assistance.",
            403,
            true,
            "ACCOUNT_BLOCKED"
          );
        }
      }

      // Check if account is active (for employers pending approval)
      if (!user.isActive && user.userType === "employer") {
        await logAuditEvent({
          userId: user.id,
          eventType: "login",
          eventStatus: "failure",
          eventMessage: "Login failed: account pending approval",
          req,
          metadata: {
            failureReason: "account_pending_approval",
            attemptedEmail: email
          }
        });
        throw new ApiError(
          "Your account is pending approval. You will be notified once approved.",
          403,
          true,
          "ACCOUNT_PENDING_APPROVAL"
        );
      }

      const payload = {
        id: user.id,
        email: user.email,
        userType: user.userType
      };

      const token = generateJWT(payload, process.env.JWT_ACCESS_KEY, "1h"); // expires in 1 hour

      const refreshToken = generateJWT(
        payload,
        process.env.JWT_REFRESH_KEY,
        "31d"
      ); // expires in 31 days

      // Remove password from user object before sending response
      const userResponse = user.toJSON();
      delete userResponse.password;

      // Log successful login
      await logAuditEvent({
        userId: user.id,
        eventType: "login",
        eventStatus: "success",
        eventMessage: "User logged in successfully",
        req
      });

      return res.status(200).json(
        ApiResp("User logged in successfully", "user", {
          token: token,
          user: userResponse
        })
      );
    } catch (e) {
      await logAuditEvent({
        userId: req?.user?.id || null,
        eventType: "exception",
        eventStatus: "failure",
        eventMessage: e.message || "Unhandled exception",
        req,
        metadata: { stack: e.stack, attemptedEmail: req.body?.email || null }
      });

      next(e);
    }
  },
  /**
   * @method signUpUser
   * @description function to register new user // usually students
   * @return : return user created and token
   * @param ['userInfo', 'email', 'password']
   */

  signUpUser: async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
      // check if email exist
      const user = await User.findOne({
        where: {
          email: req.body.email
        }
      });

      if (user) {
        await logAuditEvent({
          userId: null,
          eventType: "registration",
          eventStatus: "failure",
          eventMessage: "Registration attempt failed - email already taken",
          req,
          metadata: { failureReason: "email_already_taken" }
        });
        throw new ApiError("User email already taken", 409);
      }

      // check if id/passport number already registeredF
      const id = await StudentInformation.findOne({
        where: [
          { identificationNumber: req.body?.identificationNumber },
          { passportNumber: req.body?.passportNumber }
        ]
      });

      if (id) {
        await logAuditEvent({
          userId: null,
          eventType: "registration",
          eventStatus: "failure",
          eventMessage:
            "Registration attempt failed - id/passport number already registered",
          req,
          metadata: { failureReason: "id_passport_already_registered" },
          transaction: t
        });
        throw new ApiError(
          "User id/passport number already registered, please try reset password",
          409
        );
      }

      // if everything is fine register user
      const password = await bcryptjs.hash(
        req.body.password,
        await bcryptjs.genSalt(10)
      );

      // Generate 6-digit verification code
      const verificationCode = Math.floor(
        100000 + Math.random() * 900000
      ).toString();
      const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      const usr = await User.create(
        {
          ...req.body,
          password: password,
          profileProgress: 0,
          isActive: true,
          userType: "student",
          emailVerificationCode: verificationCode,
          emailVerificationExpires: verificationExpiry
        },
        { transaction: t }
      );
      await StudentInformation.create(
        { ...req.body, userId: usr.id },
        { transaction: t }
      );

      // Send verification email
      const emailHtml = emailVerificationTemplate(
        usr.firstName,
        usr.lastName,
        verificationCode
      );

      await sendEmail({
        email: usr.email,
        subject: "Email Verification | FASSET Career Portal",
        html: emailHtml
      });

      // Log registration
      await logAuditEvent({
        userId: usr.id,
        eventType: "registration",
        eventStatus: "success",
        eventMessage: "New student account registered",
        req,
        metadata: { userType: "student" },
        transaction: t
      });

      await t.commit();

      return res.status(201).json(
        ApiResp(
          "User created successfully. Please check your email for verification code.",
          "user",
          {
            id: usr.id,
            email: usr.email,
            firstName: usr.firstName,
            lastName: usr.lastName
          }
        )
      );
    } catch (e) {
      await logAuditEvent({
        userId: req?.user?.id || null,
        eventType: "exception",
        eventStatus: "failure",
        eventMessage: e.message || "Unhandled exception",
        req,
        metadata: { stack: e.stack },
        transaction: t
      });
      await t.rollback();
      next(e);
    }
  },

  /**
   * @method registerEmployer
   * @description function to register new employer user
   * @return : return employer user created
   * @param ['firstName', 'lastName', 'email', 'password', 'companyName', 'registrationNumber', 'industry', 'companySize', 'contactNumber', 'website']
   */
  registerEmployer: async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
      const {
        email,
        password,
        companyName,
        registrationNumber,
        industry,
        companySize,
        contactNumber,
        website
      } = req.body;

      // Check if email already exists
      const existingUser = await User.findOne({ where: { email } });

      if (existingUser) {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: "User email already exists",
          req,
          metadata: { failureReason: "email_already_exists" },
          transaction: t
        });
        throw new ApiError("User email already exists", 409);
      }

      // Hash password
      const hashedPassword = await bcryptjs.hash(
        password,
        await bcryptjs.genSalt(10)
      );

      // Generate 6-digit verification code
      const verificationCode = Math.floor(
        100000 + Math.random() * 900000
      ).toString();
      const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Create employer user with isActive set to false
      const employer = await User.create(
        {
          ...req.body,
          password: hashedPassword,
          userType: "employer",
          isActive: false,
          emailVerificationCode: verificationCode,
          emailVerificationExpires: verificationExpiry
        },
        { transaction: t }
      );

      // Create employer information
      await EmployerInformation.create(
        {
          companyName,
          registrationNumber,
          industry,
          companySize,
          contactNumber,
          website,
          userId: employer.id
        },
        { transaction: t }
      );

      // Log registration
      await logAuditEvent({
        userId: employer.id,
        eventType: "registration",
        eventStatus: "success",
        eventMessage: "New employer account registered",
        req,
        metadata: { userType: "employer" },
        transaction: t
      });

      await t.commit();

      // Send verification email to employer
      const emailHtml = emailVerificationTemplate(
        employer.firstName,
        employer.lastName,
        verificationCode
      );

      await sendEmail({
        email: employer.email,
        subject: "Email Verification | FASSET Career Portal",
        html: emailHtml
      });

      // Send notification email to admin
      const adminNotificationHtml = adminEmployerNotificationTemplate(
        employer.firstName,
        employer.lastName,
        employer.email,
        companyName,
        industry,
        employer.id
      );

      await sendEmail({
        email: process.env.ADMIN_EMAIL,
        subject: "New Employer Registration - Approval Required",
        html: adminNotificationHtml
      });

      // Remove password from response
      const employerResponse = employer.toJSON ? employer.toJSON() : employer;
      if (employerResponse.password) delete employerResponse.password;

      return res.status(201).json(
        ApiResp(
          "Employer registered successfully. Please check your email for verification code. Your account is pending approval.",
          "employer",
          {
            id: employerResponse.id,
            email: employerResponse.email,
            firstName: employerResponse.firstName,
            lastName: employerResponse.lastName,
            companyName: companyName
          }
        )
      );
    } catch (e) {
      await logAuditEvent({
        userId: req?.user?.id || null,
        eventType: "exception",
        eventStatus: "failure",
        eventMessage: e.message || "Unhandled exception",
        req,
        metadata: { stack: e.stack }
      });

      await t.rollback();
      next(e);
    }
  },

  isUserLoggedIn: async (req, res, next) => {
    try {
      const user = req.user;

      let usr = null;

      if (user.userType === "admin") {
        usr = await User.findOne({
          where: {
            id: user.id
          },
          attributes: {
            exclude: ["password"]
          },
          include: [
            {
              model: EmployerInformation,
              as: "employerInformation"
            },
            {
              model: EmployerApproval,
              as: "approvals",
              include: [
                {
                  model: User,
                  as: "approver",
                  attributes: [
                    "id",
                    "firstName",
                    "lastName",
                    "email",
                    "userType"
                  ]
                }
              ]
            },
            {
              model: ProgrammeWindow,
              as: "programmeWindows",
              limit: 3,
              order: [["dateCreated", "DESC"]],
              separate: true,
              include: [
                {
                  model: Programme,
                  as: "programme",
                  attributes: [
                    "id",
                    "title",
                    "description",
                    "duration",
                    "status"
                  ]
                }
              ]
            }
          ]
        });

        // Calculate statistics for admin
        const stats = await sequelize.query(
          `
          SELECT 
            COUNT(pw.id) as "totalWindows",
            COUNT(CASE WHEN pw."closeDate" > NOW() THEN 1 END) as "openWindows",
            COUNT(la.id) as "totalApplicants"
          FROM users u
          LEFT JOIN "programmeWindows" pw ON pw."userId" = u.id
          LEFT JOIN "learnerApplications" la ON la."programmeWindowId" = pw.id
          WHERE u.id = :userId
          GROUP BY u.id
          `,
          {
            replacements: { userId: user.id },
            type: sequelize.QueryTypes.SELECT
          }
        );

        // Add statistics and joined date to response
        if (usr) {
          usr = usr.toJSON ? usr.toJSON() : usr;
          usr.statistics = {
            totalWindows: parseInt(stats[0]?.totalWindows || 0),
            openWindows: parseInt(stats[0]?.openWindows || 0),
            totalApplicants: parseInt(stats[0]?.totalApplicants || 0),
            joinedDate: usr.dateCreated
          };
        }
      }

      if (user.userType === "employer") {
        usr = await User.findOne({
          where: {
            id: user.id
          },
          attributes: {
            exclude: ["password"]
          },
          include: [
            {
              model: EmployerFilter,
              as: "filters"
            },
            {
              model: EmployerInformation,
              as: "employerInformation"
            },
            {
              model: EmployerApproval,
              as: "approvals",
              include: [
                {
                  model: User,
                  as: "approver",
                  attributes: [
                    "id",
                    "firstName",
                    "lastName",
                    "email",
                    "userType"
                  ]
                }
              ]
            },
            {
              model: ProgrammeWindow,
              as: "programmeWindows",
              limit: 3,
              order: [["dateCreated", "DESC"]],
              separate: true,
              include: [
                {
                  model: Programme,
                  as: "programme",
                  attributes: [
                    "id",
                    "title",
                    "description",
                    "duration",
                    "status"
                  ]
                }
              ]
            }
          ]
        });

        // Calculate statistics for employer
        const stats = await sequelize.query(
          `
          SELECT 
            COUNT(pw.id) as "totalWindows",
            COUNT(CASE WHEN pw."closeDate" > NOW() THEN 1 END) as "openWindows",
            COUNT(la.id) as "totalApplicants"
          FROM users u
          LEFT JOIN "programmeWindows" pw ON pw."userId" = u.id
          LEFT JOIN "learnerApplications" la ON la."programmeWindowId" = pw.id
          WHERE u.id = :userId
          GROUP BY u.id
          `,
          {
            replacements: { userId: user.id },
            type: sequelize.QueryTypes.SELECT
          }
        );

        // Add statistics and joined date to response
        if (usr) {
          usr = usr.toJSON ? usr.toJSON() : usr;
          usr.statistics = {
            totalWindows: parseInt(stats[0]?.totalWindows || 0),
            openWindows: parseInt(stats[0]?.openWindows || 0),
            totalApplicants: parseInt(stats[0]?.totalApplicants || 0),
            joinedDate: usr.dateCreated
          };
        }
      }

      if (user.userType === "student") {
        usr = await User.findOne({
          where: {
            id: user.id
          },
          attributes: {
            exclude: ["password"]
          },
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
              model: TertiaryEducation,
              as: "tertiaryEducation"
            },
            {
              model: ProfessionalSkill,
              as: "skills"
            },
            {
              model: LearnerProgramme,
              as: "studentProgrammes",
              include: [
                {
                  model: Programme,
                  as: "programmes"
                }
              ]
            },
            {
              model: CertificateAndTraning,
              as: "certificates"
            },
            {
              model: Document,
              as: "attachments"
            }
          ]
        });
      }

      return res.status(200).json({
        success: true,
        user: usr
      });
    } catch (e) {
      await logAuditEvent({
        userId: req?.user?.id || null,
        eventType: "exception",
        eventStatus: "failure",
        eventMessage: e.message || "Unhandled exception",
        req,
        metadata: { stack: e.stack }
      });

      next(e);
    }
  },

  refreshToken: async (req, res, next) => {
    try {
      const refreshToken = req.cookies[process.env.COOKIE_REFRESH_TOKEN];

      if (!refreshToken) throw new ApiError("User refresh token expired", 401);

      const user = verifyJWT(refreshToken, process.env.JWT_REFRESH_KEY);

      if (!user) throw new ApiError("Invalid user token", 401);

      delete user.iat;
      delete user.exp;

      const token = generateJWT(user, process.env.JWT_ACCESS_KEY, "1h");

      // Log token refresh
      await logAuditEvent({
        userId: user.id || null,
        eventType: "token_refresh",
        eventStatus: "success",
        eventMessage: "Access token refreshed",
        req
      });

      res.cookie(
        process.env.COOKIE_ACCESS_TOKEN,
        token,
        process.env.COOKIE_ACCESS_TOKEN
      );

      res
        .status(200)
        .json(ApiResp("User token refreshed successfully", "token", token));
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(e);
    }
  },

  sendResetPasswordEmail: async (req, res, next) => {
    try {
      const { email } = req.body;

      const user = await User.findOne({
        where: { email: email },
        exclude: "password"
      });

      if (!user) {
        await logAuditEvent({
          userId: user?.id || null,
          eventType: "reset_password_request",
          eventStatus: "fail",
          eventMessage: "User email does not exist for password reset",
          req,
          metadata: { failureReason: "email_not_found" },
          transaction: t
        });
        throw new ApiError("User email does not exist, please register");
      }

      const resetPasswordToken = generateJWT(
        { email: req.body.email },
        process.env.JWT_RESET_KEY ||
          process.env.JWT_ACCESS_KEY ||
          "reset-secret-key",
        `1d`
      );

      // Use password reset template
      const emailHtml = passwordResetTemplate(
        user.firstName,
        user.lastName,
        resetPasswordToken
      );

      await sendEmail({
        email: user.email,
        subject: "Password Reset | FASSET Career Portal",
        html: emailHtml
      });

      // Log password reset request
      await logAuditEvent({
        userId: user.id,
        eventType: "password_reset_request",
        eventStatus: "success",
        eventMessage: "Password reset email sent",
        req
      });

      return res
        .status(200)
        .json(ApiResp("Please check your email for reset password link"));
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(e);
    }
  },

  verifyResetPasswordToken: async (req, res, next) => {
    try {
      const { token } = req.params;

      const claims = verifyJWT(token, process.env.JWT_RESET_KEY);

      // Log password reset token verification
      await logAuditEvent({
        userId: claims.id,
        eventType: "password_reset_token_verified",
        eventStatus: "success",
        eventMessage: "Password reset link verified",
        req
      });

      return res
        .status(200)
        .json(ApiResp("Reset link verified successfully", "user", claims));
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(new ApiError("Reset link invalid or expired", 400));
    }
  },

  resetPasswordUser: async (req, res, next) => {
    try {
      const { password, email } = req.body;

      const user = await User.findOne({ where: { email: email } });

      if (!user) throw new ApiError("User email does not exist", 404);

      await user.update({
        password: await bcryptjs.hash(password, await bcryptjs.genSalt(10))
      });

      // Log password reset
      await logAuditEvent({
        userId: user.id,
        eventType: "password_reset",
        eventStatus: "success",
        eventMessage: "Password reset successfully",
        req
      });

      res.status(200).json({
        success: true,
        message: "Your password was reset successfully, you can now login"
      });
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(e);
    }
  },

  deleteAccount: async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
      const { userId } = req.params;

      const { password } = req.body;

      const user = await User.findOne({
        where: { id: userId },
        transaction: t
      });

      if (!user) {
        await t.rollback();
        throw new ApiError("Your account does not exist", 404);
      }

      const isValid = await bcryptjs.compare(password, user.password);

      if (!isValid) {
        await t.rollback();
        throw new ApiError(
          "Please provide correct password to delete your account",
          404
        );
      }

      // Delete all student-related data
      await StudentInformation.destroy({
        where: { userId: userId },
        transaction: t
      });
      await Address.destroy({ where: { userId: userId }, transaction: t });
      await BasicEducation.destroy({
        where: { userId: userId },
        transaction: t
      });
      await TertiaryEducation.destroy({
        where: { userId: userId },
        transaction: t
      });
      await ProfessionalSkill.destroy({
        where: { userId: userId },
        transaction: t
      });
      await CertificateAndTraning.destroy({
        where: { userId: userId },
        transaction: t
      });
      await Document.destroy({ where: { userId: userId }, transaction: t });
      await LearnerProgramme.destroy({
        where: { userId: userId },
        transaction: t
      });

      // Delete learner applications and their documents
      const applications = await LearnerApplication.findAll({
        where: { learnerId: userId },
        transaction: t
      });

      for (const app of applications) {
        await LearnerApplicationDocument.destroy({
          where: { learnerApplicationId: app.id },
          transaction: t
        });
      }

      await LearnerApplication.destroy({
        where: { learnerId: userId },
        transaction: t
      });

      // Log account deletion before deleting user
      await logAuditEvent({
        userId,
        eventType: "account_deletion",
        eventStatus: "success",
        eventMessage: "Account deleted",
        req,
        transaction: t
      });

      // Delete user account
      await User.destroy({ where: { id: userId }, transaction: t });

      await t.commit();

      return res.status(200).json(ApiResp("User deleted successfully"));
    } catch (e) {
      if (!t.finished) {
        await t.rollback();
      }
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(e);
    }
  },

  /**
   * @method verifyEmail
   * @description Verify user email with verification code
   * @param {email, verificationCode}
   * @returns success message
   */
  verifyEmail: async (req, res, next) => {
    try {
      const { email, verificationCode } = req.body;

      // Validate input
      if (!email || !verificationCode) {
        throw new ApiError("Email and verification code are required", 400);
      }

      // Find user by email
      const user = await User.findOne({
        where: { email }
      });

      if (!user) {
        throw new ApiError("User not found", 404);
      }

      // Check if email is already verified
      if (user.isEmailConfirmed) {
        return res.status(200).json(ApiResp("Email is already verified"));
      }

      // Check if verification code matches
      if (user.emailVerificationCode !== verificationCode) {
        throw new ApiError("Invalid verification code", 400);
      }

      // Check if verification code has expired
      if (new Date() > new Date(user.emailVerificationExpires)) {
        throw new ApiError(
          "Verification code has expired. Please request a new one",
          400
        );
      }

      // Update user - mark email as verified and clear verification fields
      await user.update({
        isEmailConfirmed: true,
        emailVerificationCode: null,
        emailVerificationExpires: null
      });

      // Send welcome email
      const welcomeEmailHtml = welcomeEmailTemplate(
        user.firstName,
        user.lastName,
        user.userType
      );

      await sendEmail({
        email: user.email,
        subject: "Welcome to FASSET Career Portal!",
        html: welcomeEmailHtml
      });

      // Log email verification
      await logAuditEvent({
        userId: user.id,
        eventType: "email_verification",
        eventStatus: "success",
        eventMessage: "Email verified successfully",
        req
      });

      // If employer verified, notify all admins
      if (user.userType === "employer") {
        try {
          // Get employer information for company name
          const employerInfo = await EmployerInformation.findOne({
            where: { userId: user.id }
          });

          const companyName = employerInfo?.companyName || "Unknown Company";
          const employerName = `${user.firstName} ${user.lastName}`;

          // Create a single notification visible to all admins
          await createEmployerRegistrationNotification(
            user.id,
            employerName,
            companyName
          );
        } catch (notificationError) {
          // Log error but don't fail verification if notification fails
          try {
            await logAuditEvent({
              userId: req?.user?.id || user?.id || null,
              eventType: "notification_failure",
              eventStatus: "failure",
              eventMessage: "Failed to create admin notifications",
              req,
              metadata: {
                error: String(notificationError),
                stack: notificationError?.stack
              }
            });
          } catch (err) {}
        }
      }

      return res
        .status(200)
        .json(ApiResp("Email verified successfully. You can now log in."));
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(e);
    }
  },

  /**
   * @method resendVerificationCode
   * @description Resend email verification code
   * @param {email}
   * @returns success message
   */
  resendVerificationCode: async (req, res, next) => {
    try {
      const { email } = req.body;

      if (!email) {
        throw new ApiError("Email is required", 400);
      }

      // Find user by email
      const user = await User.findOne({
        where: { email }
      });

      if (!user) {
        throw new ApiError("User not found", 404);
      }

      // Check if email is already verified
      if (user.isEmailConfirmed) {
        return res.status(200).json(ApiResp("Email is already verified"));
      }

      // Generate new 6-digit verification code
      const verificationCode = Math.floor(
        100000 + Math.random() * 900000
      ).toString();
      const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Update user with new verification code
      await user.update({
        emailVerificationCode: verificationCode,
        emailVerificationExpires: verificationExpiry
      });

      // Send verification email
      const emailHtml = emailVerificationTemplate(
        user.firstName,
        user.lastName,
        verificationCode
      );

      await sendEmail({
        email: user.email,
        subject: "Email Verification | FASSET Career Portal",
        html: emailHtml
      });

      // Log resend verification code
      await logAuditEvent({
        userId: user.id,
        eventType: "verification_code_resent",
        eventStatus: "success",
        eventMessage: "Verification code resent to email",
        req
      });

      return res
        .status(200)
        .json(ApiResp("Verification code has been resent to your email"));
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(e);
    }
  },

  /**
   * Deactivate user account
   * @param {string} userId - User ID
   * @returns {Object} Success message
   */
  deactivateUser: async (req, res, next) => {
    try {
      const { userId } = req.params;

      // Find user
      const user = await User.findOne({
        where: { id: userId }
      });

      if (!user) {
        throw new ApiError("User not found", 404);
      }

      // Deactivate user account (capture previous status)
      const previousStatus = user.status;
      await user.update({ status: "deactivated" });

      // Prepare target user info for audit metadata (exclude sensitive fields)
      const targetUserInfo = {
        id: user.id,
        email: user.email || null,
        firstName: user.firstName || null,
        lastName: user.lastName || null,
        userType: user.userType || null,
        previousStatus
      };

      // Log account deactivation with target user details
      await logAuditEvent({
        userId: req.user?.id,
        eventType: "user_deactivated",
        eventStatus: "success",
        eventMessage: `User ${user.email} account deactivated by admin`,
        req,
        metadata: { targetUserId: userId, targetUser: targetUserInfo }
      });

      return res
        .status(200)
        .json(ApiResp("User account deactivated successfully"));
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(e);
    }
  },

  /**
   * Activate user account
   * @param {string} userId - User ID
   * @returns {Object} Success message
   */
  activateUser: async (req, res, next) => {
    try {
      const { userId } = req.params;

      // Find user
      const user = await User.findOne({
        where: { id: userId }
      });

      if (!user) {
        throw new ApiError("User not found", 404);
      }

      // Activate user account (capture previous status)
      const previousStatus = user.status;
      await user.update({ status: "active" });

      // Prepare target user info for audit metadata (exclude sensitive fields)
      const targetUserInfo = {
        id: user.id,
        email: user.email || null,
        firstName: user.firstName || null,
        lastName: user.lastName || null,
        userType: user.userType || null,
        previousStatus
      };

      // Log account activation with target user details
      await logAuditEvent({
        userId: req.user?.id,
        eventType: "user_activated",
        eventStatus: "success",
        eventMessage: `User ${user.email} account activated by admin`,
        req,
        metadata: { targetUserId: userId, targetUser: targetUserInfo }
      });

      return res
        .status(200)
        .json(ApiResp("User account activated successfully"));
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(e);
    }
  },

  /**
   * @method updateProfile
   * @description Update user and employer profile information
   * @param {firstName, lastName, email, companyName, contactNumber, industry, companySize, website}
   * @returns {Object} Updated user profile
   */
  updateProfile: async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
      const { id, userType } = req.user;
      const {
        firstName,
        lastName,
        email,
        companyName,
        contactNumber,
        industry,
        companySize,
        website
      } = req.body;

      // Find user
      const user = await User.findOne({
        where: { id: id },
        transaction: t
      });

      if (!user) {
        await t.rollback();
        throw new ApiError("User not found", 404);
      }

      // Check if new email already exists (if email is being changed)
      if (email && email !== user.email) {
        const existingUser = await User.findOne({
          where: { email: email }
        });
        if (existingUser) {
          await t.rollback();
          throw new ApiError("Email already in use", 409);
        }
      }

      // Update user profile
      const userUpdates = {
        firstName: firstName,
        lastName: lastName,
        email: email
      };

      await user.update(userUpdates, { transaction: t });

      // Update employer information if user is employer or admin with employer info
      if (userType === "employer" || (userType === "admin" && companyName)) {
        let employerInfo = await EmployerInformation.findOne({
          where: { userId: id },
          transaction: t
        });

        if (employerInfo) {
          const employerUpdates = {
            companyName: companyName,
            contactNumber: contactNumber,
            industry: industry,
            companySize: companySize,
            website: website
          };

          await employerInfo.update(employerUpdates, { transaction: t });
        }
      }

      // Commit transaction
      await t.commit();

      // Log profile update
      const changedFields = [];
      if (firstName !== user.firstName) changedFields.push("firstName");
      if (lastName !== user.lastName) changedFields.push("lastName");
      if (email && email !== user.email) changedFields.push("email");
      if (companyName || contactNumber || industry || companySize || website) {
        changedFields.push("employerInfo");
      }

      await logAuditEvent({
        userId: id,
        eventType: "profile_update",
        eventStatus: "success",
        eventMessage: "Profile updated",
        req,
        metadata: { changedFields }
      });

      // Fetch updated user with relations (after commit)
      const updatedUser = await User.findOne({
        where: { id: id },
        attributes: {
          exclude: ["password"]
        },
        include: [
          {
            model: EmployerInformation,
            as: "employerInformation"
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
            ]
          },
          {
            model: ProgrammeWindow,
            as: "programmeWindows",
            limit: 3,
            order: [["dateCreated", "DESC"]],
            separate: true,
            include: [
              {
                model: Programme,
                as: "programme",
                attributes: ["id", "title", "description", "duration", "status"]
              }
            ]
          }
        ]
      });

      return res
        .status(200)
        .json(ApiResp("Profile updated successfully", "user", updatedUser));
    } catch (e) {
      if (!t.finished) {
        await t.rollback();
      }
      try {
        await logAuditEvent({
          userId: req?.user?.id || null,
          eventType: "exception",
          eventStatus: "failure",
          eventMessage: e.message || "Unhandled exception",
          req,
          metadata: { stack: e.stack }
        });
      } catch (err) {}
      next(e);
    }
  }
};

module.exports = AuthController;

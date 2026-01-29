/**
 * ProgrammeWindowController - Handles programme window operations.
 * @module controllers/ProgrammeWindowController
 */
const {
  ProgrammeWindow,
  Programme,
  User,
  LearnerProgramme,
  LearnerApplication,
  ApplicationQuestion,
  ApplicationAnswer,
  ProgrammeWindowDocument,
  LearnerApplicationDocument,
  EmployerInformation,
  ProgrammeWindowApproval,
  StudentInformation,
  BasicEducation,
  TertiaryEducation,
  ProfessionalSkill,
  CertificateAndTraning,
  Document,
  Address,
  sequelize
} = require("../models");
const { ApiResp, ApiError } = require("../utils/Response");
const { Op } = require("sequelize");
const sendEmail = require("../utils/sendEmail");
const {
  createProgrammeWindowApprovalNotification,
  createNotification
} = require("../utils/notificationHelper");
const {
  programmeWindowSubmittedTemplate,
  adminProgrammeWindowNotificationTemplate,
  programmeWindowApprovedTemplate,
  programmeWindowRejectedTemplate,
  applicationReceivedTemplate
} = require("../utils/emailTemplates");
const path = require("path");
const fs = require("fs").promises;
const fsSync = require("fs");
const { logAuditEvent } = require("../utils/auditLogger");

const ProgrammeWindowController = {
  // ============================================================================
  // CRUD OPERATIONS - Create, Read, Update, Delete programme windows
  // ============================================================================

  /**
   * Create a new programme window (Admin only).
   * @route POST /api/programme-window
   */
  createProgrammeWindow: async (req, res, next) => {
    try {
      const {
        programmeId,
        programmeWindowName,
        description,
        openDate,
        closeDate
      } = req.body;

      // Validate that close date is after open date
      if (new Date(closeDate) <= new Date(openDate)) {
        throw new ApiError("Close date must be after open date", 400);
      }

      // Check if programme exists
      const programme = await Programme.findByPk(programmeId);
      if (!programme) {
        throw new ApiError("Programme not found", 404);
      }

      const programmeWindow = await ProgrammeWindow.create({
        programmeId,
        userId: req.user.id,
        programmeWindowName,
        description: description || null,
        openDate,
        closeDate
      });

      // Create initial approval history record with "draft" status
      await ProgrammeWindowApproval.create({
        programmeWindowId: programmeWindow.id,
        userId: req.user.id,
        approvalStatus: "draft",
        comment: null
      });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "create_programme_window",
          eventStatus: "success",
          eventMessage: `Programme window ${programmeWindow.id} created by ${req.user?.email || req.user?.id}`,
          req,
          metadata: {
            programmeWindowId: programmeWindow.id,
            programmeWindowName: programmeWindow.programmeWindowName
          }
        });
      } catch (auditErr) {
        console.error("Audit log failed (createProgrammeWindow):", auditErr);
      }

      return res
        .status(201)
        .json(
          ApiResp(
            "Programme window created successfully",
            "programmeWindow",
            programmeWindow
          )
        );
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "create_programme_window",
          eventStatus: "failure",
          eventMessage: `Failed to create programme window: ${req.body?.programmeWindowName || "unknown"}`,
          req,
          metadata: { programmeId: req.body?.programmeId }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (createProgrammeWindow, failure):",
          auditErr
        );
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Get all programme windows with pagination.
   * @route GET /api/programme-window
   */
  getAllProgrammeWindows: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 8;
      const offset = (page - 1) * limit;
      const searchQuery = req.query.search || "";
      const approvalStatusFilter = req.query.status || "";

      const where = {};
      const programmeWhere = {};
      const { Op } = require("sequelize");

      // Add search filter for programme window name, description, or programme details if provided
      if (searchQuery) {
        where[Op.or] = [
          { programmeWindowName: { [Op.iLike]: `%${searchQuery}%` } },
          { description: { [Op.iLike]: `%${searchQuery}%` } }
        ];

        programmeWhere[Op.or] = [
          { title: { [Op.iLike]: `%${searchQuery}%` } },
          { description: { [Op.iLike]: `%${searchQuery}%` } },
          { duration: { [Op.iLike]: `%${searchQuery}%` } }
        ];
      }

      // Build subquery for latest approval status if filtering by approval status
      let approvalStatusWhere = {};
      let approvalInclude = [];
      let statusFilterWindowIds = [];

      if (approvalStatusFilter) {
        // Get window IDs that match the latest approval status
        const matchingWindows = await sequelize.query(
          `SELECT DISTINCT "programmeWindowId"
           FROM "programmeWindowApprovals" pwa
           WHERE pwa."approvalStatus" = :status
           AND pwa."dateCreated" = (
             SELECT MAX("dateCreated")
             FROM "programmeWindowApprovals"
             WHERE "programmeWindowId" = pwa."programmeWindowId"
           )`,
          {
            replacements: { status: approvalStatusFilter },
            type: sequelize.QueryTypes.SELECT,
            raw: true
          }
        );

        statusFilterWindowIds = matchingWindows.map((w) => w.programmeWindowId);

        // Add the window IDs to the where clause
        if (statusFilterWindowIds.length > 0) {
          where.id = { [Op.in]: statusFilterWindowIds };
        } else {
          where.id = { [Op.in]: [] }; // Return no results if no matching status found
        }
      }

      // Build count options
      const countOptions = {
        where,
        distinct: true
      };

      // Only add include if there's a search query
      if (searchQuery) {
        countOptions.include = [
          {
            model: Programme,
            as: "programme",
            where: programmeWhere,
            required: false
          }
        ];
      }

      const total = await ProgrammeWindow.count(countOptions);

      // Get window IDs with pagination (first query)
      const windowIds = await ProgrammeWindow.findAll({
        where,
        attributes: ["id"],
        limit,
        offset,
        subQuery: false,
        group: ["ProgrammeWindow.id"],
        include: [
          ...(searchQuery
            ? [
                {
                  model: Programme,
                  as: "programme",
                  where: programmeWhere,
                  required: false,
                  attributes: []
                }
              ]
            : [])
        ],
        raw: true
      });

      // Fetch full data for those window IDs (second query)
      const programmeWindows = await ProgrammeWindow.findAll({
        where: { id: { [Op.in]: windowIds.map((w) => w.id) } },
        include: [
          {
            model: Programme,
            as: "programme",
            attributes: ["id", "title", "description", "duration"],
            required: false
          },
          {
            model: User,
            as: "user",
            attributes: ["id", "firstName", "lastName", "email"]
          },
          {
            model: ProgrammeWindowApproval,
            as: "approvalHistory",
            attributes: [
              "id",
              "userId",
              "approvalStatus",
              "comment",
              "dateCreated"
            ],
            required: false,
            include: [
              {
                model: User,
                as: "user",
                attributes: ["id", "firstName", "lastName", "email"]
              }
            ],
            order: [["dateCreated", "DESC"]]
          }
        ]
      });

      // Calculate statistics for approval statuses across the entire database
      // Get the latest approval status for EACH programme window (not affected by any filters)
      let statsQuery = `
        SELECT DISTINCT ON ("programmeWindowId") 
          "programmeWindowId",
          "approvalStatus"
        FROM "programmeWindowApprovals"
        ORDER BY "programmeWindowId", "dateCreated" DESC
      `;

      const allLatestApprovals = await sequelize.query(statsQuery, {
        type: sequelize.QueryTypes.SELECT,
        raw: true
      });

      // Format stats into an object
      const statsMap = {
        totalWindows: 0,
        totalPublished: 0,
        totalApproved: 0,
        totalDraft: 0,
        totalRejected: 0,
        totalSubmitted: 0
      };

      // Count each status from the latest approvals across entire database
      allLatestApprovals.forEach((approval) => {
        const status = approval.approvalStatus.toLowerCase();

        statsMap.totalWindows++;
        if (status === "published") statsMap.totalPublished++;
        else if (status === "approved") statsMap.totalApproved++;
        else if (status === "draft") statsMap.totalDraft++;
        else if (status === "rejected") statsMap.totalRejected++;
        else if (status === "submitted") statsMap.totalSubmitted++;
      });

      const totalPages = Math.ceil(total / limit);

      return res.status(200).json(
        ApiResp("Programme windows fetched successfully", "programmeWindows", {
          programmeWindows,
          statistics: statsMap,
          pagination: { total, page, totalPages, perPage: limit }
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get all programme windows by employer ID.
   * @route GET /api/programme-window/employer/:employerId
   */
  getWindowsByEmployerId: async (req, res, next) => {
    try {
      const { employerId } = req.params;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 8;
      const offset = (page - 1) * limit;
      const searchQuery = req.query.search || "";
      const approvalStatusFilter = req.query.status || "";

      // Verify employer exists and get employer information
      const employer = await User.findOne({
        where: { id: employerId, userType: "employer" },
        attributes: ["id", "firstName", "lastName", "email"],
        include: [
          {
            model: EmployerInformation,
            as: "employerInformation",
            attributes: ["companyName", "industry", "contactNumber", "website"]
          }
        ]
      });

      if (!employer) {
        throw new ApiError("Employer not found", 404);
      }

      const where = { userId: employerId };
      const programmeWhere = {};
      const { Op } = require("sequelize");

      // Add search filter for programme window name, description, or programme details if provided
      if (searchQuery) {
        where[Op.or] = [
          { programmeWindowName: { [Op.iLike]: `%${searchQuery}%` } },
          { description: { [Op.iLike]: `%${searchQuery}%` } }
        ];

        programmeWhere[Op.or] = [
          { title: { [Op.iLike]: `%${searchQuery}%` } },
          { description: { [Op.iLike]: `%${searchQuery}%` } },
          { duration: { [Op.iLike]: `%${searchQuery}%` } }
        ];
      }

      // Build subquery for latest approval status if filtering by approval status
      let statusFilterWindowIds = [];

      if (approvalStatusFilter) {
        // Get window IDs that match the latest approval status for this employer
        const matchingWindows = await sequelize.query(
          `SELECT DISTINCT "programmeWindowId"
           FROM "programmeWindowApprovals" pwa
           WHERE pwa."approvalStatus" = :status
           AND pwa."dateCreated" = (
             SELECT MAX("dateCreated")
             FROM "programmeWindowApprovals"
             WHERE "programmeWindowId" = pwa."programmeWindowId"
           )
           AND "programmeWindowId" IN (
             SELECT id FROM "programmeWindows" WHERE "userId" = :employerId
           )`,
          {
            replacements: { status: approvalStatusFilter, employerId },
            type: sequelize.QueryTypes.SELECT,
            raw: true
          }
        );

        statusFilterWindowIds = matchingWindows.map((w) => w.programmeWindowId);

        // Add the window IDs to the where clause
        if (statusFilterWindowIds.length > 0) {
          where.id = { [Op.in]: statusFilterWindowIds };
        } else {
          where.id = { [Op.in]: [] }; // Return no results if no matching status found
        }
      }

      // Build count options
      const countOptions = {
        where,
        distinct: true
      };

      // Only add include if there's a search query
      if (searchQuery) {
        countOptions.include = [
          {
            model: Programme,
            as: "programme",
            where: programmeWhere,
            required: false
          }
        ];
      }

      const total = await ProgrammeWindow.count(countOptions);

      // Get window IDs with pagination (first query)
      const windowIds = await ProgrammeWindow.findAll({
        where,
        attributes: ["id"],
        limit,
        offset,
        subQuery: false,
        group: ["ProgrammeWindow.id"],
        include: [
          ...(searchQuery
            ? [
                {
                  model: Programme,
                  as: "programme",
                  where: programmeWhere,
                  required: false,
                  attributes: []
                }
              ]
            : [])
        ],
        raw: true
      });

      // Fetch full data for those window IDs (second query)
      const programmeWindows = await ProgrammeWindow.findAll({
        where: { id: { [Op.in]: windowIds.map((w) => w.id) } },
        attributes: {
          include: [
            [
              sequelize.literal(
                `(SELECT COUNT(*) FROM "learnerApplications" WHERE "programmeWindowId" = "ProgrammeWindow"."id")`
              ),
              "applicationsCount"
            ]
          ]
        },
        include: [
          {
            model: Programme,
            as: "programme",
            attributes: ["id", "title", "description", "duration"],
            required: false
          },
          {
            model: User,
            as: "user",
            attributes: ["id", "firstName", "lastName", "email"]
          },
          {
            model: ProgrammeWindowApproval,
            as: "approvalHistory",
            attributes: [
              "id",
              "userId",
              "approvalStatus",
              "comment",
              "dateCreated"
            ],
            required: false,
            include: [
              {
                model: User,
                as: "user",
                attributes: ["id", "firstName", "lastName", "email"]
              }
            ],
            order: [["dateCreated", "DESC"]]
          }
        ]
      });

      // Calculate statistics for approval statuses for this employer only
      let statsQuery = `
        SELECT DISTINCT ON ("programmeWindowId") 
          "programmeWindowId",
          "approvalStatus"
        FROM "programmeWindowApprovals"
        WHERE "programmeWindowId" IN (
          SELECT id FROM "programmeWindows" WHERE "userId" = :employerId
        )
        ORDER BY "programmeWindowId", "dateCreated" DESC
      `;

      const allLatestApprovals = await sequelize.query(statsQuery, {
        replacements: { employerId },
        type: sequelize.QueryTypes.SELECT,
        raw: true
      });

      // Format stats into an object
      const statsMap = {
        totalWindows: 0,
        totalPublished: 0,
        totalApproved: 0,
        totalDraft: 0,
        totalRejected: 0,
        totalSubmitted: 0
      };

      // Count each status from the latest approvals for this employer
      allLatestApprovals.forEach((approval) => {
        const status = approval.approvalStatus.toLowerCase();

        statsMap.totalWindows++;
        if (status === "published") statsMap.totalPublished++;
        else if (status === "approved") statsMap.totalApproved++;
        else if (status === "draft") statsMap.totalDraft++;
        else if (status === "rejected") statsMap.totalRejected++;
        else if (status === "submitted") statsMap.totalSubmitted++;
      });

      const totalPages = Math.ceil(total / limit);

      return res.status(200).json(
        ApiResp("Programme windows fetched successfully", "programmeWindows", {
          programmeWindows,
          employer: employer,
          statistics: statsMap,
          pagination: { total, page, totalPages, perPage: limit }
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get a single programme window by ID.
   * @route GET /api/programme-window/:id
   */
  getProgrammeWindowById: async (req, res, next) => {
    try {
      const { id } = req.params;

      const programmeWindow = await ProgrammeWindow.findByPk(id, {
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
                attributes: [
                  "companyName",
                  "industry",
                  "contactNumber",
                  "website"
                ]
              }
            ]
          },
          {
            model: ApplicationQuestion,
            as: "questions",
            attributes: [
              "id",
              "questionText",
              "questionType",
              "options",
              "isRequired",
              "order"
            ],
            where: { status: "active" },
            required: false,
            separate: true,
            order: [["order", "ASC"]]
          },
          {
            model: ProgrammeWindowDocument,
            as: "requiredDocuments",
            attributes: [
              "id",
              "documentName",
              "documentDescription",
              "isRequired"
            ],
            where: { status: "active" },
            required: false,
            separate: true,
            order: [["dateCreated", "ASC"]]
          },
          {
            model: ProgrammeWindowApproval,
            as: "approvalHistory",
            attributes: [
              "id",
              "userId",
              "approvalStatus",
              "comment",
              "dateCreated"
            ],
            include: [
              {
                model: User,
                as: "user",
                attributes: ["id", "firstName", "lastName", "email"]
              }
            ],
            order: [["dateCreated", "DESC"]]
          }
        ]
      });

      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      return res
        .status(200)
        .json(
          ApiResp(
            "Programme window fetched successfully",
            "programmeWindow",
            programmeWindow
          )
        );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get all open programme windows (for students to apply).
   * @route GET /api/programme-window/open
   */
  getOpenProgrammeWindows: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 15;
      const offset = (page - 1) * limit;

      const currentDate = new Date();

      // Subquery to get the latest approval status for each programme window
      const latestApprovalSubquery = `(
        SELECT "approvalStatus" 
        FROM "programmeWindowApprovals" 
        WHERE "programmeWindowApprovals"."programmeWindowId" = "ProgrammeWindow"."id" 
        ORDER BY "dateCreated" DESC 
        LIMIT 1
      )`;

      const { count, rows: programmeWindows } =
        await ProgrammeWindow.findAndCountAll({
          where: {
            openDate: { [Op.lte]: currentDate },
            closeDate: { [Op.gte]: currentDate },
            [Op.and]: sequelize.where(
              sequelize.literal(latestApprovalSubquery),
              "published"
            )
          },
          limit,
          offset,
          order: [["openDate", "DESC"]],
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
                  attributes: [
                    "companyName",
                    "industry",
                    "contactNumber",
                    "website"
                  ]
                }
              ]
            },
            {
              model: ApplicationQuestion,
              as: "questions",
              attributes: [
                "id",
                "questionText",
                "questionType",
                "options",
                "isRequired",
                "order"
              ],
              where: { status: "active" },
              required: false,
              separate: true,
              order: [["order", "ASC"]]
            },
            {
              model: ProgrammeWindowDocument,
              as: "requiredDocuments",
              attributes: [
                "id",
                "documentName",
                "documentDescription",
                "isRequired"
              ],
              where: { status: "active" },
              required: false,
              separate: true,
              order: [["dateCreated", "ASC"]]
            },
            {
              model: ProgrammeWindowApproval,
              as: "approvalHistory",
              attributes: ["approvalStatus", "dateCreated"],
              limit: 1,
              order: [["dateCreated", "DESC"]],
              separate: true
            }
          ]
        });

      const totalPages = Math.ceil(count / limit);

      return res.status(200).json(
        ApiResp(
          "Open programme windows fetched successfully",
          "programmeWindows",
          {
            programmeWindows,
            pagination: { total: count, page, totalPages, perPage: limit }
          }
        )
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Update a programme window by ID.
   * @route PUT /api/programme-window/:id
   */
  updateProgrammeWindow: async (req, res, next) => {
    try {
      const { id } = req.params;

      const programmeWindow = await ProgrammeWindow.findByPk(id);

      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      // Validate that close date is after open date if both are provided
      const newOpenDate = req.body.openDate || programmeWindow.openDate;
      const newCloseDate = req.body.closeDate || programmeWindow.closeDate;

      if (new Date(newCloseDate) <= new Date(newOpenDate)) {
        throw new ApiError("Close date must be after open date", 400);
      }

      // Validate programme if provided
      if (req.body.programmeId) {
        const programme = await Programme.findByPk(req.body.programmeId);
        if (!programme) {
          throw new ApiError("Programme not found", 404);
        }
      }

      // Update programme window with all provided fields
      await programmeWindow.update(req.body);

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "update_programme_window",
          eventStatus: "success",
          eventMessage: `Programme window ${programmeWindow.id} updated by ${req.user?.email || req.user?.id}`,
          req,
          metadata: {
            programmeWindowId: programmeWindow.id,
            programmeWindowName: programmeWindow.programmeWindowName
          }
        });
      } catch (auditErr) {
        console.error("Audit log failed (updateProgrammeWindow):", auditErr);
      }

      return res
        .status(200)
        .json(
          ApiResp(
            "Programme window updated successfully",
            "programmeWindow",
            programmeWindow
          )
        );
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "update_programme_window",
          eventStatus: "failure",
          eventMessage: `Failed to update programme window ${req.params?.id || "unknown"}`,
          req,
          metadata: { programmeWindowId: req.params?.id }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (updateProgrammeWindow, failure):",
          auditErr
        );
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Delete a programme window by ID.
   * @route DELETE /api/programme-window/:id
   */
  deleteProgrammeWindow: async (req, res, next) => {
    try {
      const { id } = req.params;

      const programmeWindow = await ProgrammeWindow.findByPk(id);

      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      await programmeWindow.destroy();

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "delete_programme_window",
          eventStatus: "success",
          eventMessage: `Programme window ${id} deleted by ${req.user?.email || req.user?.id}`,
          req,
          metadata: {
            programmeWindowId: id,
            programmeWindowName: programmeWindow.programmeWindowName
          }
        });
      } catch (auditErr) {
        console.error("Audit log failed (deleteProgrammeWindow):", auditErr);
      }

      return res
        .status(200)
        .json(ApiResp("Programme window deleted successfully"));
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "delete_programme_window",
          eventStatus: "failure",
          eventMessage: `Failed to delete programme window ${req.params?.id || "unknown"}`,
          req,
          metadata: { programmeWindowId: req.params?.id }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (deleteProgrammeWindow, failure):",
          auditErr
        );
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Student applies to an open programme window.
   * @route POST /api/programme-window/:id/apply
   */
  applyToProgrammeWindow: async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { answers } = req.body; // Array of { questionId, answerText } or JSON string
      const uploadedFiles = req.files || {}; // Object with file fields from express-fileupload

      // Parse answers if it's a JSON string
      let parsedAnswers = answers;
      if (typeof answers === "string") {
        try {
          parsedAnswers = JSON.parse(answers);
        } catch (e) {
          throw new ApiError("Invalid answers format", 400);
        }
      }

      // Get user email for folder structure
      const user = await User.findByPk(userId, {
        attributes: ["email", "firstName", "lastName"]
      });

      if (!user) {
        throw new ApiError("User not found", 404);
      }

      // Check if programme window exists
      const programmeWindow = await ProgrammeWindow.findByPk(id, {
        include: [
          {
            model: Programme,
            as: "programme"
          },
          {
            model: ProgrammeWindowDocument,
            as: "requiredDocuments"
          },
          {
            model: User,
            as: "user",
            attributes: ["id", "firstName", "lastName", "email"],
            include: [
              {
                model: EmployerInformation,
                as: "employerInformation",
                attributes: [
                  "companyName",
                  "industry",
                  "contactNumber",
                  "website"
                ]
              }
            ]
          }
        ]
      });

      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      // Check if window is currently open
      const currentDate = new Date();
      if (currentDate < new Date(programmeWindow.openDate)) {
        throw new ApiError("This programme window has not opened yet", 400);
      }
      if (currentDate > new Date(programmeWindow.closeDate)) {
        throw new ApiError("This programme window has closed", 400);
      }

      // Check if student has already applied
      const existingApplication = await LearnerApplication.findOne({
        where: {
          learnerId: userId,
          programmeWindowId: id
        }
      });

      if (existingApplication) {
        throw new ApiError(
          "You have already applied to this programme window",
          409
        );
      }

      // Create learner application
      const application = await LearnerApplication.create(
        {
          programmeWindowId: id,
          learnerId: userId,
          applicationStatus: "pending",
          status: "active"
        },
        { transaction }
      );

      // Save answers to applicationAnswers table
      if (
        parsedAnswers &&
        Array.isArray(parsedAnswers) &&
        parsedAnswers.length > 0
      ) {
        // Filter out answers without valid questionId
        const validAnswers = parsedAnswers.filter(
          (answer) => answer.questionId && answer.questionId.trim() !== ""
        );

        if (validAnswers.length > 0) {
          const answerRecords = validAnswers.map((answer) => ({
            learnerApplicationId: application.id,
            applicationQuestionId: answer.questionId,
            answerText: answer.answerText || null,
            answerFile: answer.answerFile || null,
            status: "active"
          }));

          await ApplicationAnswer.bulkCreate(answerRecords, { transaction });
        }
      }

      // Save documents to learnerApplicationDocuments table and file system
      if (uploadedFiles && Object.keys(uploadedFiles).length > 0) {
        // Create directory structure: uploads/applications/<programmeWindowName>/<applicationEmail>
        const sanitizedWindowName = programmeWindow.programmeWindowName
          .replace(/[^a-z0-9]/gi, "_")
          .toLowerCase();
        const sanitizedEmail = user.email
          .replace(/[^a-z0-9]/gi, "_")
          .toLowerCase();
        const uploadDir = path.join(
          "uploads",
          "applications",
          sanitizedWindowName,
          sanitizedEmail
        );

        // Ensure directory exists
        await fs.mkdir(uploadDir, { recursive: true });

        // Process each file field
        const documentRecords = [];
        for (const [fieldName, fileData] of Object.entries(uploadedFiles)) {
          // Handle both single file and array of files
          const filesArray = Array.isArray(fileData) ? fileData : [fileData];

          for (const file of filesArray) {
            // Extract UUID from fieldName (handles formats like "documents[uuid]" or just "uuid")
            const uuidMatch = fieldName.match(/\[([^\]]+)\]/);
            const documentId = uuidMatch ? uuidMatch[1] : fieldName;

            const originalName = file.name;
            const sanitizedFileName = `${Date.now()}_${originalName.replace(
              /[^a-z0-9.]/gi,
              "_"
            )}`;
            const filePath = path.join(uploadDir, sanitizedFileName);

            // Move file to destination using express-fileupload's mv function
            await file.mv(filePath);

            documentRecords.push({
              learnerApplicationId: application.id,
              programmeWindowDocumentId: documentId,
              documentName: originalName,
              documentPath: filePath,
              status: "active"
            });
          }
        }

        await LearnerApplicationDocument.bulkCreate(documentRecords, {
          transaction
        });
      }

      await transaction.commit();

      // Send application received confirmation email to student
      try {
        const emailHtml = applicationReceivedTemplate(
          user.firstName,
          user.lastName,
          programmeWindow.programme?.title || "Programme",
          programmeWindow.programmeWindowName,
          programmeWindow.user?.employerInformation?.companyName ||
            "FASSET Career Portal"
        );

        await sendEmail({
          email: user.email,
          subject: "Application Received - FASSET Career Portal",
          html: emailHtml
        });

        console.log(
          `[Email] Application received confirmation sent to ${user.email}`
        );
      } catch (emailErr) {
        console.error("Failed to send application received email:", emailErr);
        // Don't throw - email failure shouldn't fail the application submission
      }

      return res
        .status(201)
        .json(ApiResp("Application submitted successfully"));
    } catch (e) {
      await transaction.rollback();
      console.error("Application submission error:", e);
      next(e);
    }
  },

  // ============================================================================
  // HELPER FUNCTIONS - Reusable logic for cleaner code
  // ============================================================================

  /**
   * Fetches programme window with employer information and approval status.
   * @private
   * @param {string} id - Programme window ID
   * @returns {Promise<{programmeWindow, currentApprovalStatus}>}
   * @throws {ApiError} If programme window not found
   */
  _getProgrammeWindowWithEmployer: async (id) => {
    const programmeWindow = await ProgrammeWindow.findByPk(id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName", "email"],
          include: [
            {
              model: EmployerInformation,
              as: "employerInformation",
              attributes: [
                "companyName",
                "industry",
                "contactNumber",
                "website"
              ]
            }
          ]
        },
        {
          model: ProgrammeWindowApproval,
          as: "approvalHistory",
          attributes: ["approvalStatus"],
          limit: 1,
          order: [["dateCreated", "DESC"]],
          separate: true
        }
      ]
    });

    if (!programmeWindow) {
      throw new ApiError("Programme window not found", 404);
    }

    return {
      programmeWindow,
      currentApprovalStatus:
        programmeWindow.approvalHistory?.[0]?.approvalStatus || "draft"
    };
  },

  /**
   * Builds Sequelize search conditions for multi-word queries.
   * Uses AND logic across terms and OR logic within each term's fields.
   * @private
   * @param {string} searchString - Raw search string (may contain multiple words)
   * @returns {Array} Array of Sequelize OR conditions for each search term
   */
  _buildSearchConditions: (searchString) => {
    const searchTerms = searchString
      ? searchString
          .split(/\s+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 0)
      : [];

    const termToConditions = (term) => [
      { "$learner.firstName$": { [Op.iLike]: `%${term}%` } },
      { "$learner.lastName$": { [Op.iLike]: `%${term}%` } },
      sequelize.where(
        sequelize.fn(
          "concat",
          sequelize.col("learner.firstName"),
          " ",
          sequelize.col("learner.lastName")
        ),
        { [Op.iLike]: `%${term}%` }
      ),
      { "$learner.email$": { [Op.iLike]: `%${term}%` } },
      { "$learner.status$": { [Op.iLike]: `%${term}%` } },
      {
        "$learner.studentInformation.mobileNumber$": {
          [Op.iLike]: `%${term}%`
        }
      },
      {
        "$learner.studentInformation.identificationNumber$": {
          [Op.iLike]: `%${term}%`
        }
      },
      {
        "$learner.studentInformation.passportNumber$": {
          [Op.iLike]: `%${term}%`
        }
      },
      { "$learner.studentInformation.race$": { [Op.iLike]: `%${term}%` } },
      { "$learner.studentAddress.streetNumber$": { [Op.iLike]: `%${term}%` } },
      { "$learner.studentAddress.streetName$": { [Op.iLike]: `%${term}%` } },
      { "$learner.studentAddress.suburb$": { [Op.iLike]: `%${term}%` } },
      { "$learner.studentAddress.city$": { [Op.iLike]: `%${term}%` } },
      { "$learner.studentAddress.province$": { [Op.iLike]: `%${term}%` } },
      { "$learner.studentAddress.postalCode$": { [Op.iLike]: `%${term}%` } },
      { "$learner.studentAddress.country$": { [Op.iLike]: `%${term}%` } },
      {
        "$learner.studentProgrammes.programmes.title$": {
          [Op.iLike]: `%${term}%`
        }
      },
      { applicationStatus: { [Op.iLike]: `%${term}%` } }
    ];

    return searchTerms.map((term) => ({ [Op.or]: termToConditions(term) }));
  },

  /**
   * Returns Sequelize include configuration for learner data with education and documents.
   * @private
   * @returns {Object} Sequelize include object for User model
   */
  _getLearnerInclude: () => ({
    model: User,
    as: "learner",
    attributes: [
      "id",
      "firstName",
      "lastName",
      "email",
      "profileProgress",
      "status"
    ],
    include: [
      {
        model: StudentInformation,
        as: "studentInformation",
        attributes: [
          "mobileNumber",
          "race",
          "careerStatus",
          "identificationNumber",
          "passportNumber"
        ],
        required: false
      },
      {
        model: Address,
        as: "studentAddress",
        attributes: [
          "streetNumber",
          "streetName",
          "suburb",
          "city",
          "province",
          "postalCode",
          "country"
        ],
        required: false
      },
      {
        model: TertiaryEducation,
        as: "tertiaryEducation",
        attributes: [
          "id",
          "educationLevel",
          "fieldOfStudy",
          "institution",
          "startYear",
          "endYear",
          "status"
        ],
        required: false,
        separate: true
      },
      {
        model: BasicEducation,
        as: "basicEducation",
        attributes: [
          "id",
          "grade",
          "school",
          "city",
          "province",
          "subjects",
          "completed"
        ],
        required: false
      },
      {
        model: Document,
        as: "attachments",
        attributes: [
          "id",
          "documentName",
          "originalFileName",
          "blobFileName",
          "dateCreated"
        ],
        required: false,
        separate: true
      }
    ],
    required: false
  }),

  /**
   * Returns Sequelize include configuration for application answers and documents.
   * @private
   * @returns {Array} Array of Sequelize include objects
   */
  _getApplicationInclude: () => [
    {
      model: ApplicationAnswer,
      as: "answers",
      attributes: [
        "id",
        "applicationQuestionId",
        "answerText",
        "answerFile",
        "dateCreated"
      ],
      required: false,
      separate: true
    },
    {
      model: LearnerApplicationDocument,
      as: "documents",
      attributes: [
        "id",
        "programmeWindowDocumentId",
        "documentName",
        "documentPath",
        "dateCreated"
      ],
      required: false,
      separate: true
    }
  ],

  /**
   * Calculates application statistics by status for a programme window.
   * @private
   * @param {string} programmeWindowId - Programme window ID
   * @returns {Promise<{total, pending, approved, rejected}>} Statistics object
   */
  _getApplicationStats: async (programmeWindowId) => {
    const baseWhere = { programmeWindowId };

    const [pendingCount, approvedCount, rejectedCount, totalCount] =
      await Promise.all([
        LearnerApplication.count({
          where: { ...baseWhere, applicationStatus: "pending" }
        }),
        LearnerApplication.count({
          where: { ...baseWhere, applicationStatus: "approved" }
        }),
        LearnerApplication.count({
          where: { ...baseWhere, applicationStatus: "rejected" }
        }),
        LearnerApplication.count({ where: baseWhere })
      ]);

    return {
      total: totalCount,
      pending: pendingCount,
      approved: approvedCount,
      rejected: rejectedCount
    };
  },

  /**
   * Get all applications for a specific programme window.
   * @route GET /api/programme-window/:id/applications
   */
  getWindowApplications: async (req, res, next) => {
    try {
      const { id } = req.params;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 15;
      const offset = (page - 1) * limit;
      const rawSearch = (req.query.search || "").trim();

      // Fetch programme window with employer info
      const { programmeWindow, currentApprovalStatus } =
        await ProgrammeWindowController._getProgrammeWindowWithEmployer(id);

      // Build search conditions
      const searchConditions =
        ProgrammeWindowController._buildSearchConditions(rawSearch);
      const baseWhere = { programmeWindowId: id };
      const searchWhere = searchConditions.length
        ? { [Op.or]: searchConditions }
        : undefined;

      // Fetch paginated applications
      const { rows: applications, count: filteredTotal } =
        await LearnerApplication.findAndCountAll({
          where: searchWhere
            ? { ...baseWhere, [Op.and]: [searchWhere] }
            : baseWhere,
          limit,
          offset,
          order: [["dateCreated", "DESC"]],
          distinct: true,
          include: [
            ProgrammeWindowController._getLearnerInclude(),
            ...ProgrammeWindowController._getApplicationInclude()
          ]
        });

      // Get statistics
      const applicationStats =
        await ProgrammeWindowController._getApplicationStats(id);
      const totalPages = Math.ceil(applicationStats.total / limit);

      return res.status(200).json(
        ApiResp("Applications fetched successfully", "applications", {
          applications,
          statistics: applicationStats,
          employer: programmeWindow.user,
          programmeWindow: {
            id: programmeWindow.id,
            programmeWindowName: programmeWindow.programmeWindowName,
            description: programmeWindow.description,
            openDate: programmeWindow.openDate,
            closeDate: programmeWindow.closeDate,
            approvalStatus: currentApprovalStatus
          },
          pagination: {
            total: applicationStats.total,
            page,
            totalPages,
            perPage: limit
          }
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Export all applications for a specific programme window (no pagination).
   * @route GET /api/programme-window/:id/applications/export
   */
  exportWindowApplications: async (req, res, next) => {
    try {
      const { id } = req.params;
      const rawSearch = (req.query.search || "").trim();

      // Fetch programme window with employer info
      const { programmeWindow, currentApprovalStatus } =
        await ProgrammeWindowController._getProgrammeWindowWithEmployer(id);

      // Build search conditions
      const searchConditions =
        ProgrammeWindowController._buildSearchConditions(rawSearch);
      const baseWhere = { programmeWindowId: id };
      const searchWhere = searchConditions.length
        ? { [Op.or]: searchConditions }
        : undefined;

      // Fetch all applications (no pagination for export)
      const applications = await LearnerApplication.findAll({
        where: searchWhere
          ? { ...baseWhere, [Op.and]: [searchWhere] }
          : baseWhere,
        order: [["dateCreated", "DESC"]],
        include: [
          ProgrammeWindowController._getLearnerInclude(),
          ...ProgrammeWindowController._getApplicationInclude()
        ]
      });

      // Get statistics
      const applicationStats =
        await ProgrammeWindowController._getApplicationStats(id);

      // Enrich applications with window name and document links
      const enrichedApplications = applications.map((app) => {
        const appData = app.toJSON();
        const sanitizedWindowName = programmeWindow.programmeWindowName
          .replace(/[^a-z0-9]/gi, "_")
          .toLowerCase();
        const sanitizedEmail = app.learner?.email
          .replace(/[^a-z0-9]/gi, "_")
          .toLowerCase();

        return {
          ...appData,
          programmeWindowName: programmeWindow.programmeWindowName,
          learnerDocuments: app.learner?.attachments || [],
          applicationDocumentLinks:
            app.documents?.map((doc) => ({
              documentName: doc.documentName,
              documentPath: doc.documentPath,
              documentUrl: `/uploads/applications/${sanitizedWindowName}/${sanitizedEmail}/${doc.documentPath
                .split("/")
                .pop()}`
            })) || [],
          education: {
            tertiary: app.learner?.tertiaryEducation || [],
            basic: app.learner?.basicEducation || null
          }
        };
      });
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "export_window_applications",
          eventStatus: "success",
          eventMessage: `Exported ${enrichedApplications.length} applications for programme window ${id}`,
          req,
          metadata: {
            programmeWindowId: id,
            exportedCount: enrichedApplications.length,
            search: rawSearch
          }
        });
      } catch (auditErr) {
        console.error("Audit log failed (exportWindowApplications):", auditErr);
      }

      return res.status(200).json(
        ApiResp("Applications exported successfully", "applications", {
          applications: enrichedApplications,
          statistics: applicationStats,
          employer: programmeWindow.user,
          programmeWindow: {
            id: programmeWindow.id,
            programmeWindowName: programmeWindow.programmeWindowName,
            description: programmeWindow.description,
            openDate: programmeWindow.openDate,
            closeDate: programmeWindow.closeDate,
            approvalStatus: currentApprovalStatus
          },
          exportedCount: enrichedApplications.length,
          exportedAt: new Date().toISOString()
        })
      );
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "export_window_applications",
          eventStatus: "failure",
          eventMessage: `Failed to export applications for programme window ${req.params?.id || "unknown"}`,
          req,
          metadata: {
            programmeWindowId: req.params?.id,
            search: req.query?.search
          }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (exportWindowApplications, failure):",
          auditErr
        );
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Send an email to learners who applied to a programme window.
   * Accepts a `search` query param (like export) to filter learners.
   * @route POST /api/programme-window/:id/send-student-email
   */
  sendStudentsEmail: async (req, res, next) => {
    try {
      const { id } = req.params;
      const rawSearch = (req.query.search || "").trim();
      const { subject, html, message } = req.body;

      if (!subject) throw new ApiError("Email subject is required", 400);
      if (!html && !message)
        throw new ApiError("Email html or message is required", 400);

      // Fetch programme window with employer info
      const { programmeWindow, currentApprovalStatus } =
        await ProgrammeWindowController._getProgrammeWindowWithEmployer(id);

      // Build search conditions
      const searchConditions =
        ProgrammeWindowController._buildSearchConditions(rawSearch);
      const baseWhere = { programmeWindowId: id };
      const searchWhere = searchConditions.length
        ? { [Op.or]: searchConditions }
        : undefined;

      // Fetch matching applications and learners
      const applications = await LearnerApplication.findAll({
        where: searchWhere
          ? { ...baseWhere, [Op.and]: [searchWhere] }
          : baseWhere,
        order: [["dateCreated", "DESC"]],
        include: [ProgrammeWindowController._getLearnerInclude()]
      });

      let sentCount = 0;
      let failedCount = 0;
      const failedRecipients = [];

      // Send emails in bounded concurrent batches to improve throughput
      const batchSize = parseInt(process.env.EMAIL_BATCH_SIZE, 10) || 20;
      const jobs = applications.map((app) => async () => {
        const learner = app.learner || {};
        const recipient = learner.email;
        if (!recipient) {
          return { success: false, reason: "no email", id: learner.id || null };
        }

        // Personalize content per recipient
        let emailHtml = html || message;
        emailHtml = emailHtml
          .replace(/\{\{firstName\}\}/g, learner.firstName || "")
          .replace(/\{\{lastName\}\}/g, learner.lastName || "")
          .replace(/\{\{programmeWindowName\}\}/g, programmeWindow.programmeWindowName || "")
          .replace(/\{\{companyName\}\}/g, programmeWindow.user?.employerInformation?.companyName || "");

        try {
          await sendEmail({ email: recipient, subject, html: emailHtml });
          return { success: true, email: recipient };
        } catch (err) {
          console.error(`Failed to send email to ${recipient}:`, err);
          return { success: false, email: recipient, error: err?.message || String(err) };
        }
      });

      for (let i = 0; i < jobs.length; i += batchSize) {
        const batch = jobs.slice(i, i + batchSize).map((fn) => fn());
        const results = await Promise.allSettled(batch);
        results.forEach((r) => {
          if (r.status === "fulfilled") {
            const resObj = r.value;
            if (resObj && resObj.success) sentCount++;
            else {
              failedCount++;
              failedRecipients.push(resObj);
            }
          } else {
            failedCount++;
            failedRecipients.push({ success: false, error: r.reason?.message || String(r.reason) });
          }
        });
      }

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "send_programme_window_emails",
          eventStatus: "success",
          eventMessage: `Sent ${sentCount} emails for programme window ${id}`,
          req,
          metadata: {
            programmeWindowId: id,
            total: applications.length,
            sent: sentCount,
            failed: failedCount,
            search: rawSearch
          }
        });
      } catch (auditErr) {
        console.error("Audit log failed (sendStudentsEmail):", auditErr);
      }

      return res.status(200).json(
        ApiResp("Emails processed", "emailReport", {
          total: applications.length,
          sent: sentCount,
          failed: failedCount,
          failedRecipients
        })
      );
    } catch (e) {
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "send_programme_window_emails",
          eventStatus: "failure",
          eventMessage: `Failed to send programme window emails ${req.params?.id || "unknown"}`,
          req,
          metadata: {
            programmeWindowId: req.params?.id,
            search: req.query?.search
          }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (sendStudentsEmail, failure):",
          auditErr
        );
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Get comprehensive learner profile for a specific application.
   * @route GET /api/programme-window/applications/:applicationId
   */
  getWindowApplicationById: async (req, res, next) => {
    try {
      const { applicationId } = req.params;

      // First get the application to find the learnerId
      const currentApplication = await LearnerApplication.findByPk(
        applicationId,
        {
          attributes: [
            "id",
            "learnerId",
            "programmeWindowId",
            "applicationStatus",
            "reviewComments",
            "dateCreated"
          ],
          include: [
            {
              model: ProgrammeWindow,
              as: "programmeWindow",
              attributes: [
                "id",
                "programmeWindowName",
                "description",
                "openDate",
                "closeDate"
              ],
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
                      attributes: [
                        "companyName",
                        "industry",
                        "contactNumber",
                        "website"
                      ]
                    }
                  ]
                }
              ]
            },
            {
              model: ApplicationAnswer,
              as: "answers",
              attributes: [
                "id",
                "applicationQuestionId",
                "answerText",
                "answerFile"
              ],
              include: [
                {
                  model: ApplicationQuestion,
                  as: "question",
                  attributes: ["id", "questionText", "questionType"]
                }
              ],
              separate: true
            },
            {
              model: LearnerApplicationDocument,
              as: "documents",
              attributes: [
                "id",
                "programmeWindowDocumentId",
                "documentName",
                "documentPath"
              ],
              include: [
                {
                  model: ProgrammeWindowDocument,
                  as: "requiredDocument",
                  attributes: ["id", "documentName", "isRequired"]
                }
              ],
              separate: true
            }
          ]
        }
      );

      if (!currentApplication) {
        throw new ApiError("Application not found", 404);
      }

      const learnerId = currentApplication.learnerId;

      // Get comprehensive learner information
      const learner = await User.findByPk(learnerId, {
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
          "profileProgress",
          "status",
          "dateCreated"
        ],
        include: [
          {
            model: StudentInformation,
            as: "studentInformation",
            attributes: [
              "mobileNumber",
              "race",
              "careerStatus",
              "disbility",
              "rsaId",
              "passportNumber",
              "identificationNumber"
            ]
          },
          {
            model: Address,
            as: "studentAddress",
            attributes: [
              "streetNumber",
              "streetName",
              "suburb",
              "city",
              "province",
              "postalCode",
              "country"
            ]
          },
          {
            model: BasicEducation,
            as: "basicEducation",
            attributes: [
              "id",
              "grade",
              "school",
              "city",
              "province",
              "subjects",
              "completed"
            ]
          },
          {
            model: TertiaryEducation,
            as: "tertiaryEducation",
            attributes: [
              "id",
              "educationLevel",
              "fieldOfStudy",
              "institution",
              "startYear",
              "endYear",
              "status"
            ],
            separate: true
          },
          {
            model: ProfessionalSkill,
            as: "skills",
            attributes: ["id", "skill", "skillLevel"],
            separate: true
          },
          {
            model: CertificateAndTraning,
            as: "certificates",
            attributes: [
              "id",
              "course",
              "year",
              "originalFileName",
              "certificateFileName"
            ],
            separate: true
          },
          {
            model: Document,
            as: "attachments",
            attributes: [
              "id",
              "documentName",
              "originalFileName",
              "blobFileName",
              "dateCreated"
            ],
            separate: true
          }
        ]
      });

      // Get application statistics for this learner
      const [applicationStats] = await sequelize.query(
        `
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE LOWER("applicationStatus") = 'pending') as pending,
          COUNT(*) FILTER (WHERE LOWER("applicationStatus") = 'approved') as approved,
          COUNT(*) FILTER (WHERE LOWER("applicationStatus") = 'rejected') as rejected
        FROM "learnerApplications"
        WHERE "learnerId" = :learnerId
      `,
        {
          replacements: { learnerId },
          type: sequelize.QueryTypes.SELECT
        }
      );

      // Get all application history for this learner
      const applicationHistory = await LearnerApplication.findAll({
        where: { learnerId },
        order: [["dateCreated", "DESC"]],
        attributes: [
          "id",
          "applicationStatus",
          "reviewComments",
          "reviewedAt",
          "dateCreated",
          "dateUpdated"
        ],
        include: [
          {
            model: ProgrammeWindow,
            as: "programmeWindow",
            attributes: ["id", "programmeWindowName", "openDate", "closeDate"],
            include: [
              {
                model: Programme,
                as: "programme",
                attributes: ["id", "title"]
              },
              {
                model: User,
                as: "user",
                attributes: ["id", "firstName", "lastName", "email"],
                include: [
                  {
                    model: EmployerInformation,
                    as: "employerInformation",
                    attributes: [
                      "companyName",
                      "industry",
                      "contactNumber",
                      "website"
                    ]
                  }
                ]
              }
            ]
          },
          {
            model: ApplicationAnswer,
            as: "answers",
            attributes: [
              "id",
              "applicationQuestionId",
              "answerText",
              "answerFile"
            ],
            include: [
              {
                model: ApplicationQuestion,
                as: "question",
                attributes: ["id", "questionText", "questionType"]
              }
            ],
            separate: true
          },
          {
            model: LearnerApplicationDocument,
            as: "documents",
            attributes: [
              "id",
              "programmeWindowDocumentId",
              "documentName",
              "documentPath"
            ],
            include: [
              {
                model: ProgrammeWindowDocument,
                as: "requiredDocument",
                attributes: ["id", "documentName", "isRequired"]
              }
            ],
            separate: true
          }
        ]
      });

      return res.status(200).json(
        ApiResp("Learner profile fetched successfully", "learnerProfile", {
          learner,
          currentApplication: {
            id: currentApplication.id,
            appliedDate: currentApplication.dateCreated,
            applicationStatus: currentApplication.applicationStatus,
            reviewComments: currentApplication.reviewComments,
            programmeWindow: currentApplication.programmeWindow,
            answeredQuestions: currentApplication.answers || [],
            answeredQuestionsCount: currentApplication.answers?.length || 0,
            uploadedDocuments: currentApplication.documents || [],
            uploadedDocumentsCount: currentApplication.documents?.length || 0
          },
          applicationStatistics: {
            total: parseInt(applicationStats.total) || 0,
            pending: parseInt(applicationStats.pending) || 0,
            approved: parseInt(applicationStats.approved) || 0,
            rejected: parseInt(applicationStats.rejected) || 0
          },
          applicationHistory
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  // ============================================================================
  // APPLICATION QUESTIONS - Manage programme window application questions
  // ============================================================================

  /**
   * Add a question to a programme window.
   * @route POST /api/programme-window/:id/questions
   */
  addQuestion: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { questionText, questionType, options, isRequired, order } =
        req.body;

      // Validate required fields
      if (!questionText) {
        throw new ApiError("Question text is required", 400);
      }
      if (!questionType) {
        throw new ApiError("Question type is required", 400);
      }

      // Check if programme window exists
      const programmeWindow = await ProgrammeWindow.findByPk(id);
      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      // Validate question type
      const validQuestionTypes = [
        "text",
        "textarea",
        "radio",
        "checkbox",
        "select",
        "file",
        "date"
      ];
      if (!validQuestionTypes.includes(questionType)) {
        throw new ApiError(
          `Invalid question type. Must be one of: ${validQuestionTypes.join(
            ", "
          )}`,
          400
        );
      }

      // Validate options for choice-based questions
      if (["radio", "checkbox", "select"].includes(questionType)) {
        if (!options || !Array.isArray(options) || options.length === 0) {
          throw new ApiError(
            `Options array is required for ${questionType} type questions`,
            400
          );
        }
      }

      // Get the current max order if order is not provided
      let questionOrder = order;
      if (questionOrder === undefined) {
        const maxOrderQuestion = await ApplicationQuestion.findOne({
          where: { programmeWindowId: id, status: "active" },
          order: [["order", "DESC"]]
        });
        questionOrder = maxOrderQuestion ? maxOrderQuestion.order + 1 : 0;
      }

      // Create question
      const createdQuestion = await ApplicationQuestion.create({
        programmeWindowId: id,
        questionText,
        questionType,
        options: options || null,
        isRequired: isRequired !== undefined ? isRequired : true,
        order: questionOrder,
        status: "active"
      });

      return res
        .status(201)
        .json(
          ApiResp("Question added successfully", "question", createdQuestion)
        );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get all questions for a programme window.
   * @route GET /api/programme-window/:id/questions
   */
  getQuestions: async (req, res, next) => {
    try {
      const { id } = req.params;

      // Check if programme window exists
      const programmeWindow = await ProgrammeWindow.findByPk(id);
      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      const questions = await ApplicationQuestion.findAll({
        where: {
          programmeWindowId: id,
          status: "active"
        },
        order: [
          ["order", "ASC"],
          ["dateCreated", "ASC"]
        ]
      });

      return res
        .status(200)
        .json(
          ApiResp("Questions fetched successfully", "questions", questions)
        );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Update a question.
   * @route PUT /api/programme-window/questions/:questionId
   */
  updateQuestion: async (req, res, next) => {
    try {
      const { questionId } = req.params;
      const { questionText, questionType, options, isRequired, order } =
        req.body;

      const question = await ApplicationQuestion.findByPk(questionId);
      if (!question) {
        throw new ApiError("Question not found", 404);
      }

      // Validate question type if provided
      if (questionType) {
        const validQuestionTypes = [
          "text",
          "textarea",
          "radio",
          "checkbox",
          "select",
          "file",
          "date"
        ];
        if (!validQuestionTypes.includes(questionType)) {
          throw new ApiError(
            `Invalid question type. Must be one of: ${validQuestionTypes.join(
              ", "
            )}`,
            400
          );
        }
      }

      // Update fields if provided
      if (questionText !== undefined) question.questionText = questionText;
      if (questionType !== undefined) question.questionType = questionType;
      if (options !== undefined) question.options = options;
      if (isRequired !== undefined) question.isRequired = isRequired;
      if (order !== undefined) question.order = order;

      await question.save();

      return res
        .status(200)
        .json(ApiResp("Question updated successfully", "question", question));
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Delete a question (soft delete).
   * @route DELETE /api/programme-window/questions/:questionId
   */
  deleteQuestion: async (req, res, next) => {
    try {
      const { questionId } = req.params;

      const question = await ApplicationQuestion.findByPk(questionId);
      if (!question) {
        throw new ApiError("Question not found", 404);
      }

      question.status = "deleted";
      await question.save();

      return res.status(200).json(ApiResp("Question deleted successfully"));
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  // ============================================================================
  // PROGRAMME WINDOW DOCUMENTS - Manage required documents for applications
  // ============================================================================

  /**
   * Add a required document to a programme window.
   * @route POST /api/programme-window/:id/documents
   */
  addDocument: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { documentName, documentDescription, isRequired } = req.body;

      // Validate required fields
      if (!documentName) {
        throw new ApiError("Document name is required", 400);
      }

      // Check if programme window exists
      const programmeWindow = await ProgrammeWindow.findByPk(id);
      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      // Create document
      const createdDocument = await ProgrammeWindowDocument.create({
        programmeWindowId: id,
        documentName,
        documentDescription: documentDescription || null,
        isRequired: isRequired !== undefined ? isRequired : true,
        status: "active"
      });

      return res
        .status(201)
        .json(
          ApiResp("Document added successfully", "document", createdDocument)
        );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get all required documents for a programme window.
   * @route GET /api/programme-window/:id/documents
   */
  getDocuments: async (req, res, next) => {
    try {
      const { id } = req.params;

      // Check if programme window exists
      const programmeWindow = await ProgrammeWindow.findByPk(id);
      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      const documents = await ProgrammeWindowDocument.findAll({
        where: {
          programmeWindowId: id,
          status: "active"
        },
        order: [["dateCreated", "ASC"]]
      });

      return res
        .status(200)
        .json(
          ApiResp("Documents fetched successfully", "documents", documents)
        );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Update a document requirement.
   * @route PUT /api/programme-window/documents/:documentId
   */
  updateDocument: async (req, res, next) => {
    try {
      const { documentId } = req.params;
      const { documentName, documentDescription, isRequired } = req.body;

      const document = await ProgrammeWindowDocument.findByPk(documentId);
      if (!document) {
        throw new ApiError("Document not found", 404);
      }

      // Update fields if provided
      if (documentName !== undefined) document.documentName = documentName;
      if (documentDescription !== undefined)
        document.documentDescription = documentDescription;
      if (isRequired !== undefined) document.isRequired = isRequired;

      await document.save();

      return res
        .status(200)
        .json(ApiResp("Document updated successfully", "document", document));
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Delete a document requirement (soft delete).
   * @route DELETE /api/programme-window/documents/:documentId
   */
  deleteDocument: async (req, res, next) => {
    try {
      const { documentId } = req.params;

      const document = await ProgrammeWindowDocument.findByPk(documentId);
      if (!document) {
        throw new ApiError("Document not found", 404);
      }

      document.status = "deleted";
      await document.save();

      return res.status(200).json(ApiResp("Document deleted successfully"));
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  // ============================================================================
  // APPROVAL WORKFLOW - Submit, approve, reject, and publish programme windows
  // ============================================================================

  /**
   * Submit a programme window for approval.
   * @route PUT /api/programme-window/:id/submit
   */
  submitWindowForApproval: async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
      const { id } = req.params;
      const userId = req.user.id;

      // Parallel query: Get programme window and admins simultaneously
      const [programmeWindow, admins] = await Promise.all([
        ProgrammeWindow.findByPk(id, {
          attributes: ["id", "userId", "programmeWindowName"],
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "firstName", "lastName", "email"],
              include: [
                {
                  model: EmployerInformation,
                  as: "employerInformation",
                  attributes: ["companyName"]
                }
              ]
            },
            {
              model: ProgrammeWindowApproval,
              as: "approvalHistory",
              attributes: ["approvalStatus"],
              limit: 1,
              order: [["dateCreated", "DESC"]],
              separate: true
            }
          ],
          transaction
        }),
        User.findAll({
          where: { userType: "admin" },
          attributes: ["email"],
          transaction
        })
      ]);

      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      // Authorization check
      if (programmeWindow.userId !== userId && req.user.userType !== "admin") {
        throw new ApiError(
          "You are not authorized to submit this programme window",
          403
        );
      }

      // Get current status from approval history
      const currentStatus =
        programmeWindow.approvalHistory?.[0]?.approvalStatus || "draft";

      // // Status validation
      // if (currentStatus !== "draft" || currentStatus !== "rejected") {
      //   throw new ApiError(
      //     `Programme window cannot be submitted. Current status: ${currentStatus}`,
      //     400
      //   );
      // }

      // Extract employer details
      const employer = programmeWindow.user;
      const employerName = `${employer.firstName} ${employer.lastName}`;
      const companyName =
        employer.employerInformation?.companyName || "Unknown Company";

      // Create notification and approval history record in parallel within transaction
      await Promise.all([
        createProgrammeWindowApprovalNotification(
          userId,
          id,
          programmeWindow.programmeWindowName,
          transaction
        ),
        ProgrammeWindowApproval.create(
          {
            programmeWindowId: id,
            userId: userId,
            approvalStatus: "submitted",
            comment: null
          },
          { transaction }
        )
      ]);

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "submit_programme_window",
          eventStatus: "submitted",
          eventMessage: `Programme window ${id} submitted for approval by ${req.user?.email || req.user?.id}`,
          req,
          metadata: {
            programmeWindowId: id,
            programmeWindowName: programmeWindow.programmeWindowName
          },
          transaction
        });
      } catch (auditErr) {
        console.error("Audit log failed (submitWindowForApproval):", auditErr);
      }

      // Commit transaction before sending emails
      await transaction.commit();

      // Send emails asynchronously (don't wait for completion)
      // Fire and forget pattern for better performance
      Promise.resolve().then(async () => {
        try {
          const emailPromises = [
            // Admin notification to devsupport
            sendEmail({
              email: "devsupport@fasset.org.za",
              subject: "New Programme Window Submission for Review",
              html: adminProgrammeWindowNotificationTemplate(
                employerName,
                companyName,
                programmeWindow.programmeWindowName,
                id
              )
            }).catch((err) =>
              console.error(
                `Failed to send email to devsupport@fasset.org.za:`,
                err
              )
            ),
            // Submitter acknowledgement email
            sendEmail({
              email: employer.email,
              subject: "Programme Window Submitted Successfully",
              html: programmeWindowSubmittedTemplate(
                employer.firstName,
                employer.lastName,
                programmeWindow.programmeWindowName,
                companyName
              )
            }).catch((err) =>
              console.error(
                `Failed to send acknowledgement email to ${employer.email}:`,
                err
              )
            )
          ];

          await Promise.all(emailPromises);
        } catch (err) {
          console.error("Error sending emails:", err);
        }
      });

      return res
        .status(200)
        .json(ApiResp("Programme window submitted for approval successfully"));
    } catch (e) {
      // Rollback transaction on error
      await transaction.rollback();
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "submit_programme_window",
          eventStatus: "failure",
          eventMessage: `Failed to submit programme window ${req.params?.id || "unknown"} for approval`,
          req,
          metadata: { programmeWindowId: req.params?.id }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (submitWindowForApproval, failure):",
          auditErr
        );
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Approve a programme window (Admin only).
   * @route PUT /api/programme-window/:id/approve
   */
  approveProgrammeWindow: async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
      const { id } = req.params;
      const { comment } = req.body;
      const adminId = req.user.id;

      // Get programme window with employer information
      const programmeWindow = await ProgrammeWindow.findByPk(id, {
        attributes: ["id", "programmeWindowName", "userId"],
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "firstName", "lastName", "email"],
            include: [
              {
                model: EmployerInformation,
                as: "employerInformation",
                attributes: ["companyName"]
              }
            ]
          },
          {
            model: ProgrammeWindowApproval,
            as: "approvalHistory",
            attributes: ["approvalStatus"],
            limit: 1,
            order: [["dateCreated", "DESC"]],
            separate: true
          }
        ],
        transaction
      });

      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      // Get current status from approval history
      const currentStatus =
        programmeWindow.approvalHistory?.[0]?.approvalStatus || "draft";

      // Check if window is in submitted status
      if (currentStatus !== "submitted") {
        throw new ApiError(
          `Programme window cannot be approved. Current status: ${currentStatus}`,
          400
        );
      }

      // Create approval history record
      await ProgrammeWindowApproval.create(
        {
          programmeWindowId: id,
          userId: adminId,
          approvalStatus: "approved",
          comment: comment || null
        },
        { transaction }
      );

      // Get employer details for notification and email
      const employer = programmeWindow.user;
      const companyName =
        employer.employerInformation?.companyName || "Unknown Company";

      // Create notification for employer
      await createNotification({
        recipientId: programmeWindow.userId,
        senderId: adminId,
        notificationType: "PROGRAMME_WINDOW_APPROVED",
        title: "Programme Window Approved",
        message: `Your programme window "${programmeWindow.programmeWindowName}" for ${companyName} has been approved and is ready to publish.`,
        referenceId: id,
        referenceType: "programme_window",
        actionUrl: `/programme-windows/${id}`,
        isRead: false,
        status: "active",
        transaction
      });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "approve_programme_window",
          eventStatus: "approved",
          eventMessage: `Programme window ${id} approved by ${req.user?.email || req.user?.id}`,
          req,
          metadata: { programmeWindowId: id, comment },
          transaction
        });
      } catch (auditErr) {
        console.error("Audit log failed (approveProgrammeWindow):", auditErr);
      }

      // Commit transaction
      await transaction.commit();

      // Send approval email asynchronously
      Promise.resolve().then(async () => {
        try {
          await sendEmail({
            email: employer.email,
            subject: "Programme Window Approved",
            html: programmeWindowApprovedTemplate(
              employer.firstName,
              employer.lastName,
              programmeWindow.programmeWindowName,
              companyName,
              comment
            )
          });
        } catch (err) {
          console.error(
            `Failed to send approval email to ${employer.email}:`,
            err
          );
        }
      });

      return res
        .status(200)
        .json(ApiResp("Programme window approved successfully"));
    } catch (e) {
      await transaction.rollback();
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "approve_programme_window",
          eventStatus: "failure",
          eventMessage: `Failed to approve programme window ${req.params?.id || "unknown"}`,
          req,
          metadata: { programmeWindowId: req.params?.id }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (approveProgrammeWindow, failure):",
          auditErr
        );
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Reject a programme window (Admin only).
   * @route PUT /api/programme-window/:id/reject
   */
  rejectProgrammeWindow: async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
      const { id } = req.params;
      const { comment } = req.body;
      const adminId = req.user.id;

      if (!comment) {
        throw new ApiError("Rejection comment is required", 400);
      }

      // Get programme window with employer information
      const programmeWindow = await ProgrammeWindow.findByPk(id, {
        attributes: ["id", "programmeWindowName", "userId"],
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "firstName", "lastName", "email"],
            include: [
              {
                model: EmployerInformation,
                as: "employerInformation",
                attributes: ["companyName"]
              }
            ]
          },
          {
            model: ProgrammeWindowApproval,
            as: "approvalHistory",
            attributes: ["approvalStatus"],
            limit: 1,
            order: [["dateCreated", "DESC"]],
            separate: true
          }
        ],
        transaction
      });

      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      // Get current status from approval history
      const currentStatus =
        programmeWindow.approvalHistory?.[0]?.approvalStatus || "draft";

      // Check if window is in submitted status
      if (currentStatus !== "submitted") {
        throw new ApiError(
          `Programme window cannot be rejected. Current status: ${currentStatus}`,
          400
        );
      }

      // Create rejection approval history record
      await ProgrammeWindowApproval.create(
        {
          programmeWindowId: id,
          userId: adminId,
          approvalStatus: "rejected",
          comment
        },
        { transaction }
      );

      // Create notification for employer
      await createNotification({
        recipientId: programmeWindow.userId,
        senderId: adminId,
        notificationType: "PROGRAMME_WINDOW_REJECTED",
        title: "Programme Window Rejected",
        message: `Your programme window "${programmeWindow.programmeWindowName}" has been rejected. Reason: ${comment}`,
        referenceId: id,
        referenceType: "programme_window",
        actionUrl: `/programme-windows/${id}`,
        isRead: false,
        status: "active",
        transaction
      });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "reject_programme_window",
          eventStatus: "rejected",
          eventMessage: `Programme window ${id} rejected by ${req.user?.email || req.user?.id}`,
          req,
          metadata: { programmeWindowId: id, comment },
          transaction
        });
      } catch (auditErr) {
        console.error("Audit log failed (rejectProgrammeWindow):", auditErr);
      }

      // Commit transaction
      await transaction.commit();

      // Get employer details for email
      const employer = programmeWindow.user;
      const companyName =
        employer.employerInformation?.companyName || "Unknown Company";

      // Send rejection email asynchronously
      Promise.resolve().then(async () => {
        try {
          await sendEmail({
            email: employer.email,
            subject: "Programme Window Requires Revision",
            html: programmeWindowRejectedTemplate(
              employer.firstName,
              employer.lastName,
              programmeWindow.programmeWindowName,
              companyName,
              comment
            )
          });
        } catch (err) {
          console.error(
            `Failed to send rejection email to ${employer.email}:`,
            err
          );
        }
      });

      return res
        .status(200)
        .json(ApiResp("Programme window rejected successfully"));
    } catch (e) {
      await transaction.rollback();
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "reject_programme_window",
          eventStatus: "failure",
          eventMessage: `Failed to reject programme window ${req.params?.id || "unknown"}`,
          req,
          metadata: { programmeWindowId: req.params?.id }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (rejectProgrammeWindow, failure):",
          auditErr
        );
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Publish a programme window (Admin or Employer owner).
   * @route PUT /api/programme-window/:id/publish
   */
  publishProgrammeWindow: async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
      const { id } = req.params;
      const userId = req.user.id;

      // Get programme window
      const programmeWindow = await ProgrammeWindow.findByPk(id, {
        attributes: [
          "id",
          "programmeWindowName",
          "userId",
          "openDate",
          "closeDate"
        ],
        include: [
          {
            model: ProgrammeWindowApproval,
            as: "approvalHistory",
            attributes: ["approvalStatus"],
            limit: 1,
            order: [["dateCreated", "DESC"]],
            separate: true
          }
        ],
        transaction
      });

      if (!programmeWindow) {
        throw new ApiError("Programme window not found", 404);
      }

      // Authorization check
      if (programmeWindow.userId !== userId && req.user.userType !== "admin") {
        throw new ApiError(
          "You are not authorized to publish this programme window",
          403
        );
      }

      // Get current status from approval history
      const currentStatus =
        programmeWindow.approvalHistory?.[0]?.approvalStatus || "draft";

      // Check if window is approved
      if (currentStatus !== "approved") {
        throw new ApiError(
          `Programme window cannot be published. Current status: ${currentStatus}. Only approved windows can be published.`,
          400
        );
      }

      // Validate dates
      const currentDate = new Date();
      if (new Date(programmeWindow.closeDate) < currentDate) {
        throw new ApiError(
          "Cannot publish a programme window with a close date in the past",
          400
        );
      }

      // Create published approval history record
      await ProgrammeWindowApproval.create(
        {
          programmeWindowId: id,
          userId: userId,
          approvalStatus: "published",
          comment: null
        },
        { transaction }
      );

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "publish_programme_window",
          eventStatus: "published",
          eventMessage: `Programme window ${id} published by ${req.user?.email || req.user?.id}`,
          req,
          metadata: { programmeWindowId: id },
          transaction
        });
      } catch (auditErr) {
        console.error("Audit log failed (publishProgrammeWindow):", auditErr);
      }

      // Commit transaction
      await transaction.commit();

      return res
        .status(200)
        .json(ApiResp("Programme window published successfully"));
    } catch (e) {
      await transaction.rollback();
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "publish_programme_window",
          eventStatus: "failure",
          eventMessage: `Failed to publish programme window ${req.params?.id || "unknown"}`,
          req,
          metadata: { programmeWindowId: req.params?.id }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (publishProgrammeWindow, failure):",
          auditErr
        );
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Download application document by filename.
   * @route GET /api/programme-window/download-application-document
   */
  downloadApplicationDocument: async (req, res, next) => {
    try {
      const { filename } = req.query;

      // Decode the filename (URL-encoded)
      const decodedFilename = decodeURIComponent(filename);

      // Normalize path separators - convert backslashes to forward slashes for consistent matching
      const normalizedFilename = decodedFilename.replace(/\\/g, "/");

      // Extract just the timestamp_filename part if full path was provided
      const fileNameOnly = normalizedFilename.split("/").pop();

      // Find the document in the database - search by documentPath or just the filename
      const document = await LearnerApplicationDocument.findOne({
        where: {
          [Op.or]: [
            {
              documentPath: {
                [Op.like]: `%${normalizedFilename}%`
              }
            },
            {
              documentPath: {
                [Op.like]: `%${fileNameOnly}%`
              }
            }
          ]
        }
      });

      if (!document) {
        throw new ApiError("Document not found", 404);
      }

      const filePath = path.resolve(document.documentPath);

      if (!fsSync.existsSync(filePath)) {
        throw new ApiError(
          "Your file might be corrupted, Please delete & upload a new file",
          500
        );
      }

      // Get original file name from DB
      const originalName = document.documentName || fileNameOnly;

      return res.download(filePath, originalName);
    } catch (err) {
      console.error("Error downloading document:", err);
      next(err);
    }
  },

  // ============================================================================
  // APPLICATION MANAGEMENT - Approve, reject learner applications
  // ============================================================================

  /**
   * Approve a learner application.
   * @route PUT /api/programme-window/applications/:applicationId/approve
   */
  approveApplication: async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
      const { applicationId } = req.params;
      const { reviewComments } = req.body;
      const reviewerId = req.user.id;

      // Get the application with related data
      const application = await LearnerApplication.findByPk(applicationId, {
        include: [
          {
            model: User,
            as: "learner",
            attributes: ["id", "firstName", "lastName", "email"]
          },
          {
            model: ProgrammeWindow,
            as: "programmeWindow",
            attributes: ["id", "programmeWindowName"],
            include: [
              {
                model: User,
                as: "user",
                attributes: ["id"]
              }
            ]
          }
        ],
        transaction
      });

      if (!application) {
        await transaction.rollback();
        throw new ApiError("Application not found", 404);
      }

      // Check authorization - reviewer must be admin or the employer who created the programme window
      if (
        req.user.userType !== "admin" &&
        application.programmeWindow.user.id !== req.user.id
      ) {
        await transaction.rollback();
        throw new ApiError(
          "You are not authorized to approve this application",
          403
        );
      }

      // Update application status
      application.applicationStatus = "approved";
      application.reviewedBy = reviewerId;
      application.reviewedAt = new Date();
      application.reviewComments = reviewComments || null;

      await application.save({ transaction });

      // Create notification for learner
      const { createNotification } = require("../utils/notificationHelper");
      await createNotification({
        recipientId: application.learnerId,
        senderId: reviewerId,
        notificationType: "APPLICATION_APPROVED",
        title: "Application Approved",
        message: `Your application for "${application.programmeWindow.programmeWindowName}" has been approved.`,
        referenceId: applicationId,
        referenceType: "LearnerApplication",
        actionUrl: `/learner/applications/${applicationId}`,
        transaction
      });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "approve_application",
          eventStatus: "success",
          eventMessage: `Application ${applicationId} approved by ${req.user?.email || req.user?.id}`,
          req,
          metadata: {
            applicationId,
            learnerId: application.learnerId,
            programmeWindowId: application.programmeWindow.id
          },
          transaction
        });
      } catch (auditErr) {
        console.error("Audit log failed (approveApplication):", auditErr);
      }

      await transaction.commit();

      // Send approval email asynchronously
      // Promise.resolve().then(async () => {
      //   try {
      //     const learner = application.learner;
      //     const approvalEmailTemplate =
      //       require("../utils/emailTemplates").applicationApprovedTemplate;

      //     const emailContent = approvalEmailTemplate(
      //       learner.firstName,
      //       learner.lastName,
      //       application.programmeWindow.programmeWindowName
      //     );

      //     await sendEmail({
      //       to: learner.email,
      //       subject: "Application Approved - FASSET Career Portal",
      //       html: emailContent
      //     });
      //   } catch (emailError) {
      //     console.error("Error sending approval email:", emailError);
      //   }
      // });

      return res.status(200).json(
        ApiResp("Application approved successfully", "application", {
          id: application.id,
          applicationStatus: application.applicationStatus,
          reviewedAt: application.reviewedAt,
          reviewComments: application.reviewComments
        })
      );
    } catch (e) {
      await transaction.rollback();
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "approve_application",
          eventStatus: "failure",
          eventMessage: `Failed to approve application ${req.params?.applicationId || "unknown"}`,
          req,
          metadata: { applicationId: req.params?.applicationId }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (approveApplication, failure):",
          auditErr
        );
      }
      console.error("Application approval error:", e);
      next(e);
    }
  },

  /**
   * Reject a learner application.
   * @route PUT /api/programme-window/applications/:applicationId/reject
   */
  rejectApplication: async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
      const { applicationId } = req.params;
      const { reviewComments } = req.body;
      const reviewerId = req.user.id;

      // Validate that rejection reason is provided
      if (!reviewComments) {
        await transaction.rollback();
        throw new ApiError("Rejection reason is required", 400);
      }

      // Get the application with related data
      const application = await LearnerApplication.findByPk(applicationId, {
        include: [
          {
            model: User,
            as: "learner",
            attributes: ["id", "firstName", "lastName", "email"]
          },
          {
            model: ProgrammeWindow,
            as: "programmeWindow",
            attributes: ["id", "programmeWindowName"],
            include: [
              {
                model: User,
                as: "user",
                attributes: ["id"]
              }
            ]
          }
        ],
        transaction
      });

      if (!application) {
        await transaction.rollback();
        throw new ApiError("Application not found", 404);
      }

      // Check authorization - reviewer must be admin or the employer who created the programme window
      if (
        req.user.userType !== "admin" &&
        application.programmeWindow.user.id !== req.user.id
      ) {
        await transaction.rollback();
        throw new ApiError(
          "You are not authorized to reject this application",
          403
        );
      }

      // Update application status
      application.applicationStatus = "rejected";
      application.reviewedBy = reviewerId;
      application.reviewedAt = new Date();
      application.reviewComments = reviewComments;

      await application.save({ transaction });

      // Create notification for learner
      const { createNotification } = require("../utils/notificationHelper");
      await createNotification({
        recipientId: application.learnerId,
        senderId: reviewerId,
        notificationType: "APPLICATION_REJECTED",
        title: "Application Rejected",
        message: `Your application for "${application.programmeWindow.programmeWindowName}" has been rejected.`,
        referenceId: applicationId,
        referenceType: "LearnerApplication",
        actionUrl: `/learner/applications/${applicationId}`,
        transaction
      });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "reject_application",
          eventStatus: "rejected",
          eventMessage: `Application ${applicationId} rejected by ${req.user?.email || req.user?.id}`,
          req,
          metadata: {
            applicationId,
            learnerId: application.learnerId,
            programmeWindowId: application.programmeWindow.id,
            reviewComments
          },
          transaction
        });
      } catch (auditErr) {
        console.error("Audit log failed (rejectApplication):", auditErr);
      }

      await transaction.commit();

      // Send rejection email asynchronously
      // Promise.resolve().then(async () => {
      //   try {
      //     const learner = application.learner;
      //     const rejectionEmailTemplate = require("../utils/emailTemplates")
      //       .applicationRejectedTemplate;

      //     const emailContent = rejectionEmailTemplate(
      //       learner.firstName,
      //       learner.lastName,
      //       application.programmeWindow.programmeWindowName,
      //       reviewComments
      //     );

      //     await sendEmail({
      //       to: learner.email,
      //       subject: "Application Status Update - FASSET Career Portal",
      //       html: emailContent
      //     });
      //   } catch (emailError) {
      //     console.error("Error sending rejection email:", emailError);
      //   }
      // });

      return res.status(200).json(
        ApiResp("Application rejected successfully", "application", {
          id: application.id,
          applicationStatus: application.applicationStatus,
          reviewedAt: application.reviewedAt,
          reviewComments: application.reviewComments
        })
      );
    } catch (e) {
      await transaction.rollback();
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "reject_application",
          eventStatus: "failure",
          eventMessage: `Failed to reject application ${req.params?.applicationId || "unknown"}`,
          req,
          metadata: { applicationId: req.params?.applicationId }
        });
      } catch (auditErr) {
        console.error(
          "Audit log failed (rejectApplication, failure):",
          auditErr
        );
      }
      console.error("Application rejection error:", e);
      next(e);
    }
  }
};

module.exports = ProgrammeWindowController;

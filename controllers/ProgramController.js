/**
 * ProgramController - Handles CRUD operations for programmes.
 * @module controllers/ProgramController
 */
const { Programme, LearnerProgramme, sequelize } = require("../models");
const { logAuditEvent } = require("../utils/auditLogger");
const { ApiResp, ApiError } = require("../utils/Response");

const ProgramController = {
  /**
   * Create a new programme.
   * @route POST /api/admin/programme
   */
  addProgramme: async (req, res, next) => {
    let transaction;
    try {
      const { title, description, duration } = req.body;

      // Validate required fields
      if (!title || !description || !duration) {
        throw new ApiError(
          "Title, description, and duration are required",
          400
        );
      }

      // Start transaction
      transaction = await sequelize.transaction();

      const programme = await Programme.create({
        title,
        description,
        duration
      }, { transaction });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "add_programme",
          eventStatus: "success",
          eventMessage: `Programme ${programme.id} created by ${req.user?.email || req.user?.id}`,
          req,
          metadata: { programmeId: programme.id, title: programme.title },
          transaction
        });
      } catch (auditErr) {
        console.error("Audit log failed (addProgramme):", auditErr);
      }

      await transaction.commit();

      return res
        .status(201)
        .json(
          ApiResp("Programme created successfully", "programme", programme)
        );
    } catch (e) {
      if (transaction) {
        try {
          await transaction.rollback();
        } catch (rbErr) {
          console.error("Transaction rollback failed (addProgramme):", rbErr);
        }
      }

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "add_programme",
          eventStatus: "failure",
          eventMessage: `Failed to create programme: ${req.body?.title || "unknown"}`,
          req,
          metadata: { title: req.body?.title }
        });
      } catch (auditErr) {
        console.error("Audit log failed (addProgramme, failure):", auditErr);
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Get all programmes with pagination.
   * @route GET /api/admin/programmes
   */
  getAllProgrammes: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 16;
      const offset = (page - 1) * limit;
      const searchQuery = req.query.search || "";

      const where = {};

      // Add search filter for title if provided
      if (searchQuery) {
        where.title = {
          [require("sequelize").Op.iLike]: `%${searchQuery}%`
        };
      }

      const total = await Programme.count({ where });
      const programmes = await Programme.findAll({
        where,
        limit,
        offset,
        order: [["dateCreated", "DESC"]]
      });

      const totalPages = Math.ceil(total / limit);

      return res.status(200).json(
        ApiResp("Programmes fetched successfully", "programmes", {
          programmes,
          pagination: { total, page, totalPages, perPage: limit }
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get a single programme by ID.
   * @route GET /api/admin/programme/:id
   */
  getProgrammeById: async (req, res, next) => {
    try {
      const { id } = req.params;

      const programme = await Programme.findByPk(id);

      if (!programme) {
        throw new ApiError("Programme not found", 404);
      }

      return res
        .status(200)
        .json(
          ApiResp("Programme fetched successfully", "programme", programme)
        );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Update a programme by ID.
   * @route PUT /api/admin/programme/:id
   */
  updateProgramme: async (req, res, next) => {
    let transaction;
    try {
      const { id } = req.params;
      const { title, description, duration } = req.body;

      const programme = await Programme.findByPk(id);

      if (!programme) {
        throw new ApiError("Programme not found", 404);
      }

      // Start transaction for update
      transaction = await sequelize.transaction();

      // Update only provided fields
      if (title !== undefined) programme.title = title;
      if (description !== undefined) programme.description = description;
      if (duration !== undefined) programme.duration = duration;

      await programme.save({ transaction });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "update_programme",
          eventStatus: "success",
          eventMessage: `Programme ${programme.id} updated by ${req.user?.email || req.user?.id}`,
          req,
          metadata: { programmeId: programme.id, title: programme.title },
          transaction
        });
      } catch (auditErr) {
        console.error("Audit log failed (updateProgramme):", auditErr);
      }

      await transaction.commit();

      return res
        .status(200)
        .json(
          ApiResp("Programme updated successfully", "programme", programme)
        );
    } catch (e) {
      if (transaction) {
        try {
          await transaction.rollback();
        } catch (rbErr) {
          console.error("Transaction rollback failed (updateProgramme):", rbErr);
        }
      }

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "update_programme",
          eventStatus: "failure",
          eventMessage: `Failed to update programme ${req.params?.id || "unknown"}`,
          req,
          metadata: { programmeId: req.params?.id }
        });
      } catch (auditErr) {
        console.error("Audit log failed (updateProgramme, failure):", auditErr);
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Delete a programme by ID.
   * @route DELETE /api/admin/programme/:id
   */
  deleteProgramme: async (req, res, next) => {
    let transaction;
    try {
      const { id } = req.params;

      const programme = await Programme.findByPk(id);

      if (!programme) {
        throw new ApiError("Programme not found", 404);
      }

      transaction = await sequelize.transaction();

      await programme.destroy({ transaction });

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "delete_programme",
          eventStatus: "success",
          eventMessage: `Programme ${id} deleted by ${req.user?.email || req.user?.id}`,
          req,
          metadata: { programmeId: id, title: programme.title },
          transaction
        });
      } catch (auditErr) {
        console.error("Audit log failed (deleteProgramme):", auditErr);
      }

      await transaction.commit();

      return res.status(200).json(ApiResp("Programme deleted successfully"));
    } catch (e) {
      if (transaction) {
        try {
          await transaction.rollback();
        } catch (rbErr) {
          console.error("Transaction rollback failed (deleteProgramme):", rbErr);
        }
      }

      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "delete_programme",
          eventStatus: "failure",
          eventMessage: `Failed to delete programme ${req.params?.id || "unknown"}`,
          req,
          metadata: { programmeId: req.params?.id }
        });
      } catch (auditErr) {
        console.error("Audit log failed (deleteProgramme, failure):", auditErr);
      }
      console.error(e);
      next(e);
    }
  },

  /**
   * Add a new learner programme.
   * @route POST /api/programme/learner
   */
  addLearnerProgrammes: async (req, res, next) => {
    try {
      await LearnerProgramme.create({ ...req.body });
      return res
        .status(201)
        .json(ApiResp("Learner programme created successfully"));
    } catch (e) {
      console.error(e);
      next(e);
    }
  }
};

module.exports = ProgramController;

const { Op } = require("sequelize");
const {
  Address,
  sequelize,
  User,
  StudentInformation,
  BasicEducation,
  TertiaryEducation,
  ProfessionalSkill,
  CertificateAndTraning,
  Document,
  Programme,
  LearnerProgramme
} = require("../models");
const { ApiError, ApiResp } = require("../utils/Response");
const { v4: uuid } = require("uuid");
const path = require("path");
const fs = require("fs");
const { logAuditEvent } = require("../utils/auditLogger");

const StudentController = {
  editStudentBasicInformation: async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
      const { userId } = req.params;

      const user = await User.findOne(
        { where: { id: userId } },
        { transaction: t }
      );
      const studentInfo = await StudentInformation.findOne(
        { where: { userId: userId } },
        { transaction: t }
      );

      if (!user || !studentInfo)
        throw new ApiError("Error saving user basic information", 404);

      await user.update(
        {
          ...req.body,
          profileProgress: !studentInfo.completed
            ? parseInt(user.profileProgress) + 20
            : parseInt(user.profileProgress) + 0
        },
        { transaction: t }
      );

      await studentInfo.update(
        { ...req.body, completed: true },
        { transaction: t }
      );

      await t.commit();

      return res
        .status(200)
        .json(ApiResp("User basic information updated successfully"));
    } catch (e) {
      console.log(e);
      await t.rollback();
      next(e);
    }
  },

  addStudentAddress: async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
      const user = await User.findOne(
        { where: { id: req.user.id } },
        { transaction: t }
      );

      const address = await Address.create(
        { ...req.body, userId: req.user.id },
        { transaction: t }
      );

      if (!address) throw new ApiError("Error saving address", 404);

      await user.update(
        { profileProgress: parseInt(user.profileProgress) + 20 },
        { transaction: t }
      );

      t.commit();

      return res.status(201).json(ApiResp("Address saved successfully"));
    } catch (e) {
      console.log(e);
      t.rollback();
      next(e);
    }
  },

  editStudentAddress: async (req, res, next) => {
    try {
      const { addressId } = req.params;

      const address = await Address.findOne({
        where: { [Op.and]: [{ id: addressId }, { userId: req.user.id }] }
      });

      if (!address) throw new ApiError("Address edit error", 404);

      await address.update({ ...req.body });

      return res.status(200).json(ApiResp("Address updated successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  addBasicEducation: async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
      const user = await User.findOne(
        { where: { id: req.user.id } },
        { transaction: t }
      );
      const basicEducation = await BasicEducation.create(
        {
          ...req.body,
          userId: req.user.id,
          completed: true
        },
        { transaction: t }
      );

      if (!basicEducation || !user)
        throw new ApiError("Error saving basic aducation info", 404);

      await user.update(
        { profileProgress: parseInt(user.profileProgress) + 20 },
        { transaction: t }
      );

      t.commit();

      return res
        .status(201)
        .json(ApiResp("Basic education saved successfully"));
    } catch (e) {
      console.log(e);
      t.rollback();
      next(e);
    }
  },

  editBasicEducation: async (req, res, next) => {
    try {
      const { basicEducationId } = req.params;

      const basicEducation = await BasicEducation.findOne({
        where: { id: basicEducationId }
      });

      if (!basicEducation)
        throw new ApiError("Error updating basic education info", 404);

      await basicEducation.update({ ...req.body });

      return res
        .status(200)
        .json(ApiResp("Basic education info updated successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  addTertiaryEducation: async (req, res, next) => {
    try {
      await TertiaryEducation.create({ ...req.body });

      return res
        .status(201)
        .json(ApiResp("Tertiary education info saved successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  editTertiaryEducation: async (req, res, next) => {
    try {
      const { tertiaryEducationId } = req.params;

      const tertiaryEducation = await TertiaryEducation.findOne({
        where: { id: tertiaryEducationId }
      });

      if (!tertiaryEducation)
        throw new ApiError("Error updating tertiary education info");

      await tertiaryEducation.update({ ...req.body });

      return res
        .status(200)
        .json(ApiResp("Tertiary education info updated successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  deleteTertiaryEducation: async (req, res, next) => {
    try {
      const { tertiaryEducationId } = req.params;

      await TertiaryEducation.destroy({ where: { id: tertiaryEducationId } });

      return res.status(200).json(ApiResp("Record deleted successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  addProfessionalSkill: async (req, res, next) => {
    try {
      const professionalSkill = await ProfessionalSkill.create({ ...req.body });

      if (!professionalSkill)
        throw new ApiError("Error saving professional skill", 404);

      return res
        .status(201)
        .json(ApiResp("Professional skill saved successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  editProfessionalSkill: async (req, res, next) => {
    try {
      const { professionalSkillId } = req.params;

      const professionalSkill = await ProfessionalSkill.findOne({
        where: { id: professionalSkillId }
      });

      if (!professionalSkill)
        throw new ApiError("Error updating professional skill", 404);

      await professionalSkill.update({ ...req.body });

      return res
        .status(200)
        .json(ApiResp("Professional skill update successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  deleteProfessionalSkill: async (req, res, next) => {
    try {
      const { professionalSkillId } = req.params;

      await ProfessionalSkill.destroy({ where: { id: professionalSkillId } });

      return res
        .status(200)
        .json(ApiResp("Professional skill deleted successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  addCertification: async (req, res, next) => {
    try {
      const files = req.files;

      let certificateFile = "";
      let certificateNewFile = "";

      if (files) {
        certificateFile = files.certificateFile;
        const fileExt = certificateFile.name.split(".").pop();
        certificateNewFile = `${uuid()}.${fileExt}`;
        certificateFile.mv(
          `${process.env.STUDENT_DOC_FOLDER}/${certificateNewFile}`
        );
      }

      await CertificateAndTraning.create({
        ...req.body,
        certificateFileName: certificateNewFile,
        originalFileName: certificateFile.name
      });

      return res.status(201).json(ApiResp("Certificate added successfully"));
    } catch (e) {
      console.log(e);
    }
  },

  editCertification: async (req, res, next) => {
    console.log(req.body);
    try {
      const { certificateId } = req.body;

      const certificate = await CertificateAndTraning.findOne({
        where: { id: certificateId }
      });

      if (!certificate)
        throw new ApiError("Error updating certificate information", 404);

      const files = req.files;

      let certificateFile = "";
      let certificateNewFile = "";
      let originalFileName = "";

      if (files) {
        certificateFile = files.certificateFile;
        const fileExt = path.extname(certificateFile.name);
        certificateNewFile = `${uuid()}.${fileExt}`;
        originalFileName = certificateNewFile.name;
        certificateFile.mv(
          `${process.env.STUDENT_DOC_FOLDER}/${certificateNewFile}`
        );
      } else {
        certificateNewFile = req.body.certificateFile;
        certificateFile = req.body.originalFileName;
      }

      await certificate.update({
        ...req.body,
        certificateFileName: certificateNewFile,
        originalFileName: originalFileName
      });

      return res.status(200).json(ApiResp("Certificate updated successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  deleteCertification: async (req, res, next) => {
    try {
      const { certificateId } = req.params;

      await CertificateAndTraning.destroy({ where: { id: certificateId } });

      return res.status(200).json(ApiResp("Certificate deleted successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  downloadCertificate: async (req, res, next) => {
    try {
      const { filename } = req.query;
      const filePath = `${process.env.STUDENT_DOC_FOLDER}/${filename}`;

      if (!fs.existsSync(filePath)) {
        throw new ApiError(
          "Your file might be corrupted, Please delete & upload a new file",
          500
        );
      }

      // Get original file name from DB
      const cert = await CertificateAndTraning.findOne({
        where: { certificateFileName: filename }
      });
      const originalName = cert ? cert.originalFileName : filename;

      return res.download(filePath, originalName);
    } catch (err) {
      console.log(err);
      next(err);
    }
  },

  addDocument: async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
      const files = req.files;
      const documentFile = files.file;
      const fileExt = documentFile.name.split(".").pop();
      const documentFileName = `${uuid()}.${fileExt}`;

      const save = documentFile.mv(
        `${process.env.STUDENT_CERTIFICATE_FOLDER}/${documentFileName}`
      );

      if (!save) throw new ApiError("Error uploading document", 400);

      await Document.create(
        {
          ...req.body,
          userId: req.user.id,
          originalFileName: documentFile.name,
          blobFileName: documentFileName
        },
        { transaction: t }
      );

      const documents = await Document.findAll(
        { where: { userId: req.user.id } },
        { transaction: t }
      );

      const user = await User.findOne(
        { where: { id: req.user.id } },
        { transaction: t }
      );

      // Required documents for profile completion
      const requiredDocs = ["Matric Certificate", "Id Document", "CV"];

      // Count how many required documents have been uploaded
      const requiredDocsCount = documents.filter((doc) =>
        requiredDocs.includes(doc.documentName)
      ).length;

      // Add 40% total for 3 required documents: 13% + 13% + 14% = 40%
      // Only add progress if this is one of the required documents
      let progressIncrement = 0;
      if (requiredDocs.includes(req.body.documentName)) {
        progressIncrement =
          requiredDocsCount === 1
            ? 13
            : requiredDocsCount === 2
              ? 13
              : requiredDocsCount === 3
                ? 14
                : 0;
      }

      await user.update(
        {
          profileProgress: parseInt(user.profileProgress) + progressIncrement
        },
        { transaction: t }
      );

      t.commit();

      return res.status(201).json(ApiResp("Document added successfully"));
    } catch (e) {
      console.log(e);
      t.rollback();
      next(e);
    }
  },

  deleteDocument: async (req, res, next) => {
    try {
      const { id } = req.params;

      console.log(id);

      await Document.destroy({ where: { id: id } });

      return res.status(200).json(ApiResp("Document deleted successfully"));
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  downloadDocument: async (req, res, next) => {
    try {
      const { filename } = req.query;
      const filePath = `${process.env.STUDENT_CERTIFICATE_FOLDER}/${filename}`;

      if (!fs.existsSync(filePath)) {
        throw new ApiError(
          "Your file might be corrupted, Please delete & upload a new file",
          500
        );
      }

      // Get original file name from DB
      const doc = await Document.findOne({ where: { blobFileName: filename } });
      const originalName = doc ? doc.originalFileName : filename;

      return res.download(filePath, originalName);
    } catch (err) {
      console.log(err);
      next(err);
    }
  },

  getAllProgrammes: async (req, res, next) => {
    try {
      const programmes = await Programme.findAll();

      return res
        .status(200)
        .json(
          ApiResp("Programmes fetched successfully", "programmes", programmes)
        );
    } catch (e) {
      console.log(e);
      next(e);
    }
  },

  saveLearnerProgrammes: async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
      const { programmes, userId } = req.body;

      const user = await User.findOne(
        { where: { id: userId } },
        { transaction: t }
      );

      await LearnerProgramme.destroy(
        { where: { userId: userId } },
        { transaction: t }
      );

      for (const programme of programmes) {
        await LearnerProgramme.create(
          {
            programmeId: programme.id,
            userId: userId
          },
          { transaction: t }
        );
      }

      t.commit();

      return res.status(201).json(ApiResp("Interest saved successfully"));
    } catch (e) {
      console.log(e);
      t.rollback();
      next(e);
    }
  },

  /**
   * Get all students with pagination and search.
   */
  getAllStudents: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const search = (req.query.search || "").trim();
      const limit = 15;
      const offset = (page - 1) * limit;

      // Define includes (always return all related data)
      const includes = [
        {
          model: StudentInformation,
          as: "studentInformation",
          required: false
        },
        {
          model: Address,
          as: "studentAddress",
          required: false,
          attributes: {
            exclude: ["id", "dateCreated", "dateUpdated", "userId", "completed"]
          }
        },
        {
          model: BasicEducation,
          as: "basicEducation",
          required: false,
          attributes: {
            exclude: [
              "id",
              "dateCreated",
              "dateUpdated",
              "userId",
              "completed",
              "school",
              "city",
              "province"
            ]
          }
        },
        {
          model: TertiaryEducation,
          as: "tertiaryEducation",
          required: false,
          attributes: {
            exclude: [
              "id",
              "dateCreated",
              "dateUpdated",
              "userId",
              "completed",
              "school",
              "city",
              "province",
              "startYear",
              "endYear",
              "status",
              "institution"
            ]
          }
        },
        {
          model: ProfessionalSkill,
          as: "skills",
          required: false
        },
        {
          model: LearnerProgramme,
          as: "studentProgrammes",
          required: false,
          include: [
            {
              model: Programme,
              as: "programmes",
              required: false,
              attributes: {
                exclude: ["id", "dateCreated", "dateUpdated", "status"]
              }
            }
          ]
        },
        {
          model: CertificateAndTraning,
          as: "certificates",
          required: false,
          attributes: {
            exclude: [
              "id",
              "dateCreated",
              "dateUpdated",
              "userId",
              "completed",
              "status"
            ]
          }
        },
        {
          model: Document,
          as: "attachments",
          required: false,
          attributes: {
            exclude: [
              "id",
              "dateCreated",
              "dateUpdated",
              "userId",
              "completed",
              "status"
            ]
          }
        }
      ];

      // Build search condition with aliased fields
      const baseWhere = { userType: "student" };
      const searchConditions = [];

      if (search) {
        searchConditions.push({
          [Op.or]: [
            { firstName: { [Op.iLike]: `%${search}%` } },
            { lastName: { [Op.iLike]: `%${search}%` } },
            { email: { [Op.iLike]: `%${search}%` } },
            sequelize.literal(
              `"studentInformation"."mobileNumber" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentInformation"."identificationNumber" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentInformation"."race" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentAddress"."streetNumber" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentAddress"."streetName" ILIKE '%${search}%'`
            ),
            sequelize.literal(`"studentAddress"."suburb" ILIKE '%${search}%'`),
            sequelize.literal(`"studentAddress"."city" ILIKE '%${search}%'`),
            sequelize.literal(
              `"studentAddress"."province" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentAddress"."postalCode" ILIKE '%${search}%'`
            ),
            sequelize.literal(`"studentAddress"."country" ILIKE '%${search}%'`),
            sequelize.literal(
              `"studentProgrammes->programmes"."title" ILIKE '%${search}%'`
            )
          ]
        });
      }

      const whereCondition = searchConditions.length
        ? { ...baseWhere, [Op.and]: searchConditions }
        : baseWhere;

      // Get total count
      const total = await User.count({
        where: whereCondition,
        distinct: true,
        col: "id",
        include: [
          {
            model: StudentInformation,
            as: "studentInformation",
            required: false
          },
          { model: Address, as: "studentAddress", required: false },
          {
            model: LearnerProgramme,
            as: "studentProgrammes",
            required: false,
            include: [{ model: Programme, as: "programmes", required: false }]
          }
        ]
      });

      // Get user IDs with pagination
      const userIds = await User.findAll({
        where: whereCondition,
        attributes: ["id"],
        limit,
        offset,
        subQuery: false,
        group: ["User.id"],
        include: [
          {
            model: StudentInformation,
            as: "studentInformation",
            required: false,
            attributes: []
          },
          {
            model: Address,
            as: "studentAddress",
            required: false,
            attributes: []
          },
          {
            model: LearnerProgramme,
            as: "studentProgrammes",
            required: false,
            attributes: [],
            include: [
              {
                model: Programme,
                as: "programmes",
                required: false,
                attributes: []
              }
            ]
          }
        ],
        raw: true
      });

      // Fetch full data for those users
      const students = await User.findAll({
        where: { id: { [Op.in]: userIds.map((u) => u.id) } },
        attributes: { exclude: ["password"] },
        include: includes
      });

      const totalPages = Math.ceil(total / limit);
      return res.status(200).json(
        ApiResp("All students fetched", "students", {
          students,
          pagination: { total, page, totalPages, perPage: limit }
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Export all students matching search criteria (no pagination).
   */
  exportLearners: async (req, res, next) => {
    try {
      const search = (req.query.search || "").trim();

      // Define includes (always return all related data)
      const includes = [
        {
          model: StudentInformation,
          as: "studentInformation",
          required: false
        },
        {
          model: Address,
          as: "studentAddress",
          required: false
        },
        {
          model: BasicEducation,
          as: "basicEducation",
          required: false
        },
        {
          model: TertiaryEducation,
          as: "tertiaryEducation",
          required: false
        },
        { model: ProfessionalSkill, as: "skills", required: false },
        {
          model: LearnerProgramme,
          as: "studentProgrammes",
          required: false,
          include: [
            {
              model: Programme,
              as: "programmes",
              required: false
            }
          ]
        },
        {
          model: CertificateAndTraning,
          as: "certificates",
          required: false
        },
        {
          model: Document,
          as: "attachments",
          required: false
        }
      ];

      // Build search condition
      const baseWhere = { userType: "student" };
      const searchConditions = [];

      if (search) {
        searchConditions.push({
          [Op.or]: [
            { firstName: { [Op.iLike]: `%${search}%` } },
            { lastName: { [Op.iLike]: `%${search}%` } },
            { email: { [Op.iLike]: `%${search}%` } },
            sequelize.literal(
              `"studentInformation"."mobileNumber" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentInformation"."identificationNumber" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentInformation"."race" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentAddress"."streetNumber" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentAddress"."streetName" ILIKE '%${search}%'`
            ),
            sequelize.literal(`"studentAddress"."suburb" ILIKE '%${search}%'`),
            sequelize.literal(`"studentAddress"."city" ILIKE '%${search}%'`),
            sequelize.literal(
              `"studentAddress"."province" ILIKE '%${search}%'`
            ),
            sequelize.literal(
              `"studentAddress"."postalCode" ILIKE '%${search}%'`
            ),
            sequelize.literal(`"studentAddress"."country" ILIKE '%${search}%'`),
            sequelize.literal(
              `"studentProgrammes->programmes"."title" ILIKE '%${search}%'`
            )
          ]
        });
      }

      const whereCondition = searchConditions.length
        ? { ...baseWhere, [Op.and]: searchConditions }
        : baseWhere;

      // Get user IDs matching search (no pagination)
      const userIds = await User.findAll({
        where: whereCondition,
        attributes: ["id"],
        subQuery: false,
        group: ["User.id"],
        include: [
          {
            model: StudentInformation,
            as: "studentInformation",
            required: false,
            attributes: []
          },
          {
            model: Address,
            as: "studentAddress",
            required: false,
            attributes: []
          },
          {
            model: LearnerProgramme,
            as: "studentProgrammes",
            required: false,
            attributes: [],
            include: [
              {
                model: Programme,
                as: "programmes",
                required: false,
                attributes: []
              }
            ]
          }
        ],
        raw: true
      });

      // Fetch full data for those users
      const students = await User.findAll({
        where: { id: { [Op.in]: userIds.map((u) => u.id) } },
        attributes: { exclude: ["password"] },
        include: includes
      });

      // Record audit that export was performed (non-fatal)
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "export_learners",
          eventStatus: "success",
          eventMessage: `Exported ${students.length} learners`,
          req,
          metadata: {
            filters: { search },
            exportedCount: students.length,
            performedByEmail: req.user?.email || null
          }
        });
      } catch (err) {
        console.error("Failed to write export learners audit log:", err);
      }

      return res.status(200).json(
        ApiResp("Students exported successfully", "students", {
          students,
          total: students.length
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * Get learner statistics (total count and breakdown by race).
   */
  getLearnerStats: async (req, res, next) => {
    try {
      // Get total number of learners
      const totalLearners = await User.count({
        where: { userType: "student" }
      });

      // Get race breakdown
      const raceStats = await StudentInformation.findAll({
        attributes: [
          "race",
          [sequelize.fn("COUNT", sequelize.col("id")), "count"]
        ],
        group: ["race"],
        raw: true
      });

      // Initialize race categories
      const raceBreakdown = {
        Black: 0,
        White: 0,
        Coloured: 0,
        Indian: 0,
        NotSpecified: 0
      };

      // Process race stats
      raceStats.forEach((stat) => {
        const race = stat.race ? stat.race.trim() : null;
        const count = parseInt(stat.count, 10);

        if (!race) {
          raceBreakdown.NotSpecified += count;
        } else if (race.toLowerCase() === "black") {
          raceBreakdown.Black += count;
        } else if (race.toLowerCase() === "white") {
          raceBreakdown.White += count;
        } else if (race.toLowerCase() === "coloured") {
          raceBreakdown.Coloured += count;
        } else if (race.toLowerCase() === "indian") {
          raceBreakdown.Indian += count;
        } else {
          raceBreakdown.NotSpecified += count;
        }
      });

      return res.status(200).json(
        ApiResp("Learner statistics fetched successfully", "stats", {
          totalLearners,
          raceBreakdown
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },
  /**
   * Get a single student by ID with full profile information.
   * Includes: address, skills, documents, basic education, tertiary education,
   * learner programmes, student information, certificates.
   */
  getStudentById: async (req, res, next) => {
    try {
      const { userId } = req.params;

      // Accept either User.id or StudentInformation.id
      let targetUser = await User.findOne({ where: { id: userId } });

      if (!targetUser) {
        const studentInfo = await StudentInformation.findOne({
          where: { id: userId }
        });
        if (studentInfo) {
          targetUser = await User.findOne({
            where: { id: studentInfo.userId }
          });
        }
      }

      if (!targetUser) {
        throw new ApiError("Student not found", 404);
      }

      if (targetUser.userType !== "student") {
        throw new ApiError("User is not a student", 400);
      }

      const student = await User.findOne({
        where: { id: targetUser.id },
        attributes: { exclude: ["password"] },
        include: [
          {
            model: StudentInformation,
            as: "studentInformation",
            required: false
          },
          { model: Address, as: "studentAddress", required: false },
          { model: BasicEducation, as: "basicEducation", required: false },
          {
            model: TertiaryEducation,
            as: "tertiaryEducation",
            required: false
          },
          { model: ProfessionalSkill, as: "skills", required: false },
          {
            model: LearnerProgramme,
            as: "studentProgrammes",
            required: false,
            include: [{ model: Programme, as: "programmes", required: false }]
          },
          { model: CertificateAndTraning, as: "certificates", required: false },
          { model: Document, as: "attachments", required: false }
        ]
      });

      return res
        .status(200)
        .json(ApiResp("Student fetched successfully", "student", student));
    } catch (e) {
      console.error(e);
      next(e);
    }
  }
};

module.exports = StudentController;

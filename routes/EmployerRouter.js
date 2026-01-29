const { Router } = require("express");
const AuthMid = require("../middlewares/AuthMid");
const {
  addEmployerUser,
  addAdmin,
  getAllEmployers,
  getAllAdmins,
  getEmployerById,
  getWindowsByEmployerId,
  approveEmployer,
  rejectEmployer,
  updateEmployerUser
} = require("../controllers/EmployerController");
const { authorize } = require("../middlewares/authorize");

const EmployerRouter = Router();

// Employer routes
EmployerRouter.post("/", AuthMid, authorize("admin"), addEmployerUser);
EmployerRouter.post("/add-admin", AuthMid, authorize("admin"), addAdmin);
EmployerRouter.get("/", AuthMid, authorize("admin"), getAllEmployers);
EmployerRouter.get("/admins", AuthMid, authorize("admin"), getAllAdmins);

/**
 * @route GET /api/employer/:employerId
 * @description Get employer by ID with approval information
 * @access Private - Admin only
 */
EmployerRouter.get(
  "/:employerId",
  AuthMid,
  authorize("admin"),
  getEmployerById
);

EmployerRouter.get(
  "/:employerId/windows",
  AuthMid,
  authorize("admin"),
  getWindowsByEmployerId
);

/**
 * @route PUT /api/employer/:employerId/approve
 * @description Approve or reject employer account
 * @access Private - Admin only
 */
EmployerRouter.put(
  "/:employerId/approve",
  AuthMid,
  authorize("admin"),
  approveEmployer
);

/**
 * @route PUT /api/employer/:employerId/reject
 * @description Reject employer account application
 * @access Private - Admin only
 */
EmployerRouter.put(
  "/:employerId/reject",
  AuthMid,
  authorize("admin"),
  rejectEmployer
);

/**
 * @route PUT /api/employer/update
 * @description Update employer user and company information by email
 * @access Private - Admin only
 */
EmployerRouter.put(
  "/update",
  AuthMid,
  authorize("employer"),
  updateEmployerUser
);

module.exports = EmployerRouter;

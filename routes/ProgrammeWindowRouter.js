const { Router } = require("express");
const AuthMid = require("../middlewares/AuthMid");
const {
  createProgrammeWindow,
  getAllProgrammeWindows,
  getOpenProgrammeWindows,
  getProgrammeWindowById,
  updateProgrammeWindow,
  deleteProgrammeWindow,
  applyToProgrammeWindow,
  getWindowApplications,
  exportWindowApplications,
  sendStudentsEmail,
  getWindowsByEmployerId,
  addQuestion,
  getQuestions,
  updateQuestion,
  deleteQuestion,
  addDocument,
  getDocuments,
  updateDocument,
  deleteDocument,
  submitWindowForApproval,
  approveProgrammeWindow,
  rejectProgrammeWindow,
  publishProgrammeWindow,
  getWindowApplicationById,
  downloadApplicationDocument,
  approveApplication,
  rejectApplication
} = require("../controllers/ProgrammeWindowController");
const { authorize } = require("../middlewares/authorize");

const ProgrammeWindowRouter = Router();

// Admin routes - Create, Update, Delete programme windows
ProgrammeWindowRouter.post(
  "/",
  AuthMid,
  authorize("admin", "employer"),
  createProgrammeWindow
);
ProgrammeWindowRouter.put(
  "/:id",
  AuthMid,
  authorize("admin", "employer"),
  updateProgrammeWindow
);
ProgrammeWindowRouter.delete(
  "/:id",
  AuthMid,
  authorize("admin"),
  deleteProgrammeWindow
);

// Submit programme window for approval
ProgrammeWindowRouter.put(
  "/:id/submit",
  AuthMid,
  authorize("admin", "employer"),
  submitWindowForApproval
);

// Approve programme window (Admin only)
ProgrammeWindowRouter.put(
  "/:id/approve",
  AuthMid,
  authorize("admin"),
  approveProgrammeWindow
);

// Reject programme window (Admin only)
ProgrammeWindowRouter.put(
  "/:id/reject",
  AuthMid,
  authorize("admin"),
  rejectProgrammeWindow
);

// Publish programme window (Admin or Employer owner)
ProgrammeWindowRouter.put(
  "/:id/publish",
  AuthMid,
  authorize("admin", "employer"),
  publishProgrammeWindow
);

// Public/Student routes - View and apply to programme windows
ProgrammeWindowRouter.get(
  "/",
  AuthMid,
  authorize("admin"),
  getAllProgrammeWindows
);
ProgrammeWindowRouter.get("/open", AuthMid, getOpenProgrammeWindows);
ProgrammeWindowRouter.get(
  "/employer/:employerId",
  AuthMid,
  authorize("admin", "employer"),
  getWindowsByEmployerId
);

// Download application document (must be before /:id to avoid parameter matching)
ProgrammeWindowRouter.get(
  "/download-application-document",
  downloadApplicationDocument
);

ProgrammeWindowRouter.get("/:id", AuthMid, getProgrammeWindowById);
ProgrammeWindowRouter.post(
  "/:id/apply",
  AuthMid,
  authorize("student"),
  applyToProgrammeWindow
);

// Admin route - View applications for a specific window
ProgrammeWindowRouter.get(
  "/:id/applications",
  AuthMid,
  authorize("admin", "employer"),
  getWindowApplications
);

// Admin route - Export all applications for a specific window
ProgrammeWindowRouter.get(
  "/:id/applications/export",
  AuthMid,
  authorize("admin", "employer"),
  exportWindowApplications
);

// Send email to students who applied to a programme window (Admin or Employer)
ProgrammeWindowRouter.post(
  "/:id/send-student-email",
  AuthMid,
  authorize("admin", "employer"),
  sendStudentsEmail
);

ProgrammeWindowRouter.get(
  "/:applicationId/application",
  AuthMid,
  authorize("admin", "employer"),
  getWindowApplicationById
);

// Approve application route (Admin or Employer owner)
ProgrammeWindowRouter.put(
  "/applications/:applicationId/approve",
  AuthMid,
  authorize("admin", "employer"),
  approveApplication
);

// Reject application route (Admin or Employer owner)
ProgrammeWindowRouter.put(
  "/applications/:applicationId/reject",
  AuthMid,
  authorize("admin", "employer"),
  rejectApplication
);

// Questions routes
ProgrammeWindowRouter.post(
  "/:id/questions",
  AuthMid,
  authorize("admin", "employer"),
  addQuestion
);
ProgrammeWindowRouter.get("/:id/questions", AuthMid, getQuestions);
ProgrammeWindowRouter.put(
  "/questions/:questionId",
  AuthMid,
  authorize("admin", "employer"),
  updateQuestion
);
ProgrammeWindowRouter.delete(
  "/questions/:questionId",
  AuthMid,
  authorize("admin", "employer"),
  deleteQuestion
);

// Documents routes
ProgrammeWindowRouter.post(
  "/:id/documents",
  AuthMid,
  authorize("admin", "employer"),
  addDocument
);
ProgrammeWindowRouter.get("/:id/documents", AuthMid, getDocuments);
ProgrammeWindowRouter.put(
  "/documents/:documentId",
  AuthMid,
  authorize("admin", "employer"),
  updateDocument
);
ProgrammeWindowRouter.delete(
  "/documents/:documentId",
  AuthMid,
  authorize("admin", "employer"),
  deleteDocument
);

module.exports = ProgrammeWindowRouter;

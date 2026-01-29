const { Router } = require("express");
const DashboardController = require("../controllers/DashboardController");
const AuthMid = require("../middlewares/AuthMid");
const { authorize } = require("../middlewares/authorize");

const DashboardRouter = Router();

/**
 * Admin Dashboard Routes
 * Requires authentication and admin role
 */
DashboardRouter.get(
  "/admin",
  AuthMid,
  authorize("admin"),
  DashboardController.getAdminDashboard
);

/**
 * Employer Dashboard Routes
 * Requires authentication and employer role
 */
DashboardRouter.get(
  "/employer",
  AuthMid,
  authorize("employer"),
  DashboardController.getEmployerDashboard
);

/**
 * Student Dashboard Routes
 * Requires authentication and student role
 */
DashboardRouter.get(
  "/student",
  AuthMid,
  authorize("student"),
  DashboardController.getStudentDashboard
);

/**
 * Quick Stats Route
 * Optimized for real-time polling, available to all authenticated users
 * Returns role-specific stats based on user type
 */
DashboardRouter.get("/quick-stats", AuthMid, DashboardController.getQuickStats);

/**
 * Fix Profile Progress Route
 * Admin only - Recalculates profile progress for all existing users
 */
DashboardRouter.post(
  "/fix-profile-progress",
  AuthMid,
  authorize("admin"),
  DashboardController.fixUserProfileProgress
);

/**
 * Report Statistics Route
 * Admin only - Get overall application statistics
 * @route GET /api/v1/dashboard/report-stats
 */
DashboardRouter.get(
  "/report-stats",
  AuthMid,
  authorize("admin"),
  DashboardController.getReportStats
);

/**
 * Detailed Analytics Route
 * Admin only - Get detailed analytics including applications, demographics, and interests
 * @route GET /api/v1/dashboard/analytics
 */
DashboardRouter.get(
  "/analytics",
  AuthMid,
  authorize("admin"),
  DashboardController.getDetailedAnalytics
);

/**
 * Programmes List Route
 * Admin only - Get paginated list of all programmes
 * @route GET /api/v1/dashboard/programmes?page=1
 */
DashboardRouter.get(
  "/programmes",
  AuthMid,
  authorize("admin"),
  DashboardController.getAllProgrammesList
);

/**
 * Programme Windows List Route
 * Admin only - Get paginated list of all programme windows
 * @route GET /api/v1/dashboard/programme-windows?page=1
 */
DashboardRouter.get(
  "/programme-windows",
  AuthMid,
  authorize("admin"),
  DashboardController.getAllProgrammeWindowsList
);

/**
 * Audit Logs Route
 * Admin only - Fetch paginated audit logs with filtering
 * @route GET /api/v1/dashboard/audit-logs
 */
DashboardRouter.get(
  "/audit-logs",
  AuthMid,
  authorize("admin"),
  DashboardController.getAuditLogs
);

/**
 * Export Audit Logs Route
 * Admin only - returns matching audit logs payload for frontend export
 * @route GET /api/v1/dashboard/export-audit-logs
 */
DashboardRouter.get(
  "/export-audit-logs",
  AuthMid,
  authorize("admin"),
  DashboardController.exportAuditLogs
);

module.exports = DashboardRouter;

const { Router } = require("express");
const NotificationController = require("../controllers/NotificationController");
const AuthMid = require("../middlewares/AuthMid");
const { authorize } = require("../middlewares/authorize");

const router = Router();

/**
 * Student notifications
 * @route GET /api/notifications/student/:studentId
 * @access Private (student or admin)
 */
router.get(
  "/student/:studentId",
  AuthMid,
  NotificationController.getNotificationsForStudent
);

/**
 * Employer notifications
 * @route GET /api/notifications/employer/:employerId
 * @access Private (employer or admin)
 */
router.get(
  "/employer/:employerId",
  AuthMid,
  NotificationController.getNotificationsForEmployer
);

/**
 * Admin notifications (global)
 * @route GET /api/notifications/admin
 * @access Private - Admin only
 */
router.get(
  "/admin",
  AuthMid,
  authorize("admin"),
  NotificationController.getAdminNotifications
);

/**
 * Mark notification as read
 * @route PUT /api/notifications/:notificationId/read
 */
router.put(
  "/:notificationId/read",
  AuthMid,
  NotificationController.readNotification
);

module.exports = router;

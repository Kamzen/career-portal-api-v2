const {
  Notification,
  User,
  EmployerInformation
} = require("../models");
const { ApiResp } = require("../utils/Response");
const { Op } = require("sequelize");

const NotificationController = {
  /**
   * GET /api/notifications/student/:studentId
   */
  getNotificationsForStudent: async (req, res, next) => {
    try {
      const { studentId } = req.params;
      const requester = req.user;

      if (requester.userType !== "admin" && String(requester.id) !== String(studentId)) {
        return res.status(403).json(ApiResp("Forbidden", null, false));
      }

      const notifications = await Notification.findAll({
        where: { recipientId: studentId, status: "active" },
        include: [
          { model: User, as: "sender", attributes: ["id", "firstName", "lastName", "email", "userType"] }
        ],
        order: [["createdAt", "DESC"]]
      });

      return res.status(200).json(
        ApiResp("Student notifications retrieved successfully", {
          notifications,
          total: notifications.length,
          unreadCount: notifications.filter((n) => !n.isRead).length
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * GET /api/notifications/employer/:employerId
   */
  getNotificationsForEmployer: async (req, res, next) => {
    try {
      const { employerId } = req.params;
      const requester = req.user;

      if (requester.userType !== "admin" && String(requester.id) !== String(employerId)) {
        return res.status(403).json(ApiResp("Forbidden", null, false));
      }

      const notifications = await Notification.findAll({
        where: { recipientId: employerId, status: "active" },
        include: [
          {
            model: User,
            as: "sender",
            attributes: ["id", "firstName", "lastName", "email", "userType"],
            include: [{ model: EmployerInformation, as: "employerInformation", attributes: ["companyName"], required: false }]
          }
        ],
        order: [["createdAt", "DESC"]]
      });

      return res.status(200).json(
        ApiResp("Employer notifications retrieved successfully", {
          notifications,
          total: notifications.length,
          unreadCount: notifications.filter((n) => !n.isRead).length
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * GET /api/notifications/admin
   */
  getAdminNotifications: async (req, res, next) => {
    try {
      const requester = req.user;
      if (requester.userType !== "admin") {
        return res.status(403).json(ApiResp("Forbidden", null, false));
      }

      const notifications = await Notification.findAll({
        where: {
          status: "active",
          [Op.or]: [{ recipientId: null }, { recipientId: requester.id }]
        },
        include: [{ model: User, as: "sender", attributes: { exclude: ["password"] } }],
        order: [["createdAt", "DESC"]]
      });

      return res.status(200).json(
        ApiResp("Admin notifications retrieved successfully", {
          notifications,
          total: notifications.length,
          unreadCount: notifications.filter((n) => !n.isRead).length
        })
      );
    } catch (e) {
      console.error(e);
      next(e);
    }
  },

  /**
   * PUT /api/notifications/:notificationId/read
   */
  readNotification: async (req, res, next) => {
    try {
      const { notificationId } = req.params;
      const requester = req.user;

      const notification = await Notification.findOne({ where: { id: notificationId, status: "active" } });
      if (!notification) return res.status(404).json(ApiResp("Notification not found", null, false));

      if (requester.userType !== "admin" && String(notification.recipientId) !== String(requester.id)) {
        return res.status(403).json(ApiResp("Forbidden", null, false));
      }

      notification.isRead = true;
      notification.readAt = new Date();
      await notification.save();

      return res.status(200).json(ApiResp("Notification marked as read", notification));
    } catch (e) {
      console.error(e);
      next(e);
    }
  }
};

module.exports = NotificationController;

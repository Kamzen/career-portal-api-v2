const { Notification } = require("../models");

/**
 * Create a notification with all database fields
 * @param {Object} params - Notification parameters matching database schema
 * @param {string|null} params.recipientId - User ID of recipient (null for broadcast)
 * @param {string|null} params.senderId - User ID of sender
 * @param {string} params.notificationType - Type of notification
 * @param {string} params.title - Notification title
 * @param {string} params.message - Notification message
 * @param {string|null} params.referenceId - ID of related entity
 * @param {string|null} params.referenceType - Type of reference entity
 * @param {string|null} params.actionUrl - URL to navigate to
 * @param {boolean} params.isRead - Whether notification is read (default: false)
 * @param {string} params.status - Notification status (default: "active")
 * @param {Date|null} params.readAt - When notification was read (default: null)
 * @param {Object} params.transaction - Sequelize transaction (optional)
 * @returns {Promise<Notification|null>}
 */
const createNotification = async ({
  recipientId = null,
  senderId = null,
  notificationType,
  title,
  message,
  referenceId = null,
  referenceType = null,
  actionUrl = null,
  isRead = false,
  status = "active",
  readAt = null,
  transaction = null
}) => {
  try {
    if (!notificationType) {
      throw new Error("notificationType is required");
    }

    const notificationData = {
      recipientId,
      senderId,
      notificationType,
      title,
      message,
      referenceId,
      referenceType,
      actionUrl,
      isRead,
      status,
      readAt
    };

    const notification = await Notification.create(
      notificationData,
      transaction ? { transaction } : {}
    );

    console.log(`[Notification] Created ${notificationType}:`, {
      recipientId,
      senderId,
      referenceId,
      title
    });

    return notification;
  } catch (error) {
    console.error("Failed to create notification:", error);
    return null;
  }
};

/**
 * Create notifications for multiple recipients (broadcast)
 * @param {Object} params - Broadcast parameters
 * @param {Array<string>} params.recipientIds - Array of user IDs to notify
 * @param {string|null} params.senderId - User ID of sender
 * @param {string} params.notificationType - Type of notification
 * @param {string} params.title - Notification title
 * @param {string} params.message - Notification message
 * @param {string|null} params.referenceId - ID of related entity
 * @param {string|null} params.referenceType - Type of reference entity
 * @param {string|null} params.actionUrl - URL to navigate to
 * @param {Object} params.transaction - Sequelize transaction (optional)
 * @returns {Promise<Array<Notification|null>>}
 */
const broadcastNotification = async ({
  recipientIds,
  senderId = null,
  notificationType,
  title,
  message,
  referenceId = null,
  referenceType = null,
  actionUrl = null,
  transaction = null
}) => {
  try {
    const notifications = await Promise.all(
      recipientIds.map((recipientId) =>
        createNotification({
          recipientId,
          senderId,
          notificationType,
          title,
          message,
          referenceId,
          referenceType,
          actionUrl,
          transaction
        })
      )
    );

    console.log(
      `[Notification] Broadcast ${notificationType} to ${recipientIds.length} recipients`
    );
    return notifications;
  } catch (error) {
    console.error("Failed to broadcast notification:", error);
    return [];
  }
};

/**
 * Notification templates - Helper to generate notification fields
 * Use these to maintain consistency across similar notification types
 */
const NOTIFICATION_TEMPLATES = {
  employerRegistration: (senderName, companyName, senderId) => ({
    notificationType: "EMPLOYER_REGISTRATION",
    title: "New Employer Registration",
    message: `${senderName} from ${companyName} has registered and requires approval.`,
    referenceType: "User",
    referenceId: senderId,
    actionUrl: `/user/employers/${senderId}`
  }),
  programmeWindowApproval: (windowName, employerId, windowId) => ({
    notificationType: "PROGRAMME_WINDOW_APPROVAL",
    title: "Programme Window Pending Approval",
    message: `A new programme window "${windowName}" has been created and requires approval.`,
    referenceType: "ProgrammeWindow",
    referenceId: windowId,
    actionUrl: `/programme-window/${windowId}`
  }),
  applicationComment: (senderName, applicationId, windowId, commentId) => ({
    notificationType: "APPLICATION_COMMENT",
    title: "New Comment on Your Application",
    message: `${senderName} has commented on your application.`,
    referenceType: "ApplicationComment",
    referenceId: commentId,
    actionUrl: `/programme-window/${windowId}/applications/${applicationId}`
  }),
  applicationApproved: (programmeTitle, applicationId) => ({
    notificationType: "APPLICATION_APPROVED",
    title: "Congratulations! Application Approved",
    message: `Your application for ${programmeTitle} has been approved.`,
    referenceType: "LearnerApplication",
    referenceId: applicationId,
    actionUrl: `/programme-window/${windowId}/applications/${applicationId}`
  }),
  applicationRejected: (programmeTitle, applicationId, windowId) => ({
    notificationType: "APPLICATION_REJECTED",
    title: "Application Rejected",
    message: `Your application for ${programmeTitle} has been rejected.`,
    referenceType: "LearnerApplication",
    referenceId: applicationId,
    actionUrl: `/programme-window/${windowId}/applications/${applicationId}`
  }),
  applicationStatusChange: (status, applicationId, windowId) => ({
    notificationType: "APPLICATION_STATUS_CHANGE",
    title: "Application Status Updated",
    message: `Your application status has been updated to: ${status}`,
    referenceType: "LearnerApplication",
    referenceId: applicationId,
    actionUrl: `/programme-window/${windowId}/applications/${applicationId}`
  }),
  profileIncomplete: () => ({
    notificationType: "PROFILE_INCOMPLETE",
    title: "Complete Your Profile",
    message: "Please complete your profile to apply for programmes.",
    referenceType: "User",
    actionUrl: `/profile`
  }),
  windowClosingSoon: (windowName, windowId) => ({
    notificationType: "PROGRAMME_WINDOW_CLOSING",
    title: "Application Window Closing Soon",
    message: `The application window for "${windowName}" closes soon.`,
    referenceType: "ProgrammeWindow",
    referenceId: windowId,
    actionUrl: `/programme-window/${windowId}`
  })
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 * @returns {Promise<Notification|null>}
 */
const markNotificationAsRead = async (notificationId) => {
  try {
    const notification = await Notification.findByPk(notificationId);
    if (notification) {
      await notification.update({
        isRead: true,
        readAt: new Date()
      });
      console.log("[Notification] Marked as read:", notificationId);
    }
    return notification;
  } catch (error) {
    console.error("Failed to mark notification as read:", error);
    return null;
  }
};

/**
 * Mark all notifications as read for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>} - Number of notifications updated
 */
const markAllNotificationsAsRead = async (userId) => {
  try {
    const [count] = await Notification.update(
      {
        isRead: true,
        readAt: new Date()
      },
      {
        where: {
          recipientId: userId,
          isRead: false,
          status: "active"
        }
      }
    );
    console.log(
      `[Notification] Marked ${count} notifications as read for user:`,
      userId
    );
    return count;
  } catch (error) {
    console.error("Failed to mark all notifications as read:", error);
    return 0;
  }
};

/**
 * Delete/deactivate a notification
 * @param {string} notificationId - Notification ID
 * @returns {Promise<Notification|null>}
 */
const deleteNotification = async (notificationId) => {
  try {
    const notification = await Notification.findByPk(notificationId);
    if (notification) {
      await notification.update({ status: "deleted" });
      console.log("[Notification] Deleted:", notificationId);
    }
    return notification;
  } catch (error) {
    console.error("Failed to delete notification:", error);
    return null;
  }
};

/**
 * Get unread notifications for a user
 * @param {string} userId - User ID
 * @param {number} limit - Number of notifications to fetch (default: 10)
 * @returns {Promise<Array<Notification>>}
 */
const getUnreadNotifications = async (userId, limit = 10) => {
  try {
    const notifications = await Notification.findAll({
      where: {
        recipientId: userId,
        isRead: false,
        status: "active"
      },
      order: [["createdAt", "DESC"]],
      limit
    });
    return notifications;
  } catch (error) {
    console.error("Failed to get unread notifications:", error);
    return [];
  }
};

/**
 * Get all notifications for a user with pagination
 * @param {string} userId - User ID
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 20)
 * @returns {Promise<Object>} - {notifications, total, page, totalPages}
 */
const getUserNotifications = async (userId, page = 1, limit = 20) => {
  try {
    const offset = (page - 1) * limit;
    const { count, rows } = await Notification.findAndCountAll({
      where: {
        recipientId: userId,
        status: "active"
      },
      order: [["createdAt", "DESC"]],
      limit,
      offset,
      distinct: true
    });

    return {
      notifications: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit)
    };
  } catch (error) {
    console.error("Failed to get user notifications:", error);
    return { notifications: [], total: 0, page, totalPages: 0 };
  }
};

/**
 * Get unread notification count for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>}
 */
const getUnreadCount = async (userId) => {
  try {
    const count = await Notification.count({
      where: {
        recipientId: userId,
        isRead: false,
        status: "active"
      }
    });
    return count;
  } catch (error) {
    console.error("Failed to get unread count:", error);
    return 0;
  }
};

/**
 * Backward compatibility wrappers using the generic createNotification
 */

const createEmployerRegistrationNotification = async (
  employerId,
  employerName,
  companyName
) => {
  const template = NOTIFICATION_TEMPLATES.employerRegistration(
    employerName,
    companyName,
    employerId
  );
  return createNotification({
    recipientId: null,
    senderId: employerId,
    ...template
  });
};

const createProgrammeWindowApprovalNotification = async (
  employerId,
  programmeWindowId,
  windowName,
  transaction = null
) => {
  const template = NOTIFICATION_TEMPLATES.programmeWindowApproval(
    windowName,
    employerId,
    programmeWindowId
  );
  return createNotification({
    recipientId: null,
    senderId: employerId,
    transaction,
    ...template
  });
};

const createApplicationCommentNotification = async (
  learnerId,
  senderId,
  applicationId,
  commentId,
  senderName
) => {
  const template = NOTIFICATION_TEMPLATES.applicationComment(
    senderName,
    applicationId,
    commentId
  );
  return createNotification({
    recipientId: learnerId,
    senderId,
    ...template
  });
};

module.exports = {
  NOTIFICATION_TEMPLATES,
  createNotification,
  broadcastNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  getUnreadNotifications,
  getUserNotifications,
  getUnreadCount,
  // Backward compatibility wrappers
  createEmployerRegistrationNotification,
  createProgrammeWindowApprovalNotification,
  createApplicationCommentNotification
};

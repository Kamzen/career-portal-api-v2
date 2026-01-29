const { AuditLog, sequelize } = require("../models");
const { UAParser } = require("ua-parser-js");

/**
 * Parse device and request information from Express request
 * @param {Object} req - Express request object
 * @returns {Object} Parsed device and client info
 */
const parseRequestInfo = (req) => {
  // Parse user-agent as fallback if frontend doesn't provide headers
  const parser = new UAParser(req.headers["user-agent"] || "");
  const uaResult = parser.getResult();

  console.log("[AuditLog] Parsed User-Agent:", uaResult);

  const ipAddress =
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.ip ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    null;

  // Prefer frontend-provided headers over parsed UA
  const requestInfo = {
    ipAddress,
    userAgent: req.headers["user-agent"] || null,
    deviceType: req.headers["x-device-type"] || uaResult.device?.type || null,
    deviceVendor: req.headers["x-device-vendor"] || uaResult.device?.vendor || null,
    deviceModel: req.headers["x-device-model"] || uaResult.device?.model || null,
    os: req.headers["x-device-os"] || uaResult.os?.name || null,
    osVersion: req.headers["x-os-version"] || uaResult.os?.version || null,
    browser: req.headers["x-device-browser"] || uaResult.browser?.name || null,
    browserVersion: req.headers["x-browser-version"] || uaResult.browser?.version || null,
    platform: req.headers["x-platform"] || null,
    appVersion: req.headers["x-app-version"] || null,
    deviceId: req.headers["x-device-id"] || null,
    timezone: req.body?.timezone || null
  };

  console.log("[AuditLog] Captured request info:", requestInfo);
  return requestInfo;
};

/**
 * Log an audit event
 * @param {Object} params - Audit log parameters
 * @param {string|null} params.userId - User ID (nullable for anonymous events)
 * @param {string} params.eventType - Type of event (login, registration, etc.)
 * @param {string} params.eventStatus - success, failure, pending
 * @param {string} params.eventMessage - Human-readable description
 * @param {Object} params.req - Express request object
 * @param {Object} params.metadata - Additional event-specific data
 * @param {Object} params.transaction - Optional Sequelize transaction
 * @returns {Promise<AuditLog|null>}
 */
const logAuditEvent = async ({
  userId = null,
  eventType,
  eventStatus = "success",
  eventMessage = null,
  req,
  metadata = {},
  transaction = null
}) => {
  try {
    const requestInfo = parseRequestInfo(req);

    const txProvided = !!transaction;
    const tx = transaction || (await sequelize.transaction());

    const auditLog = await AuditLog.create(
      {
        userId,
        eventType,
        eventStatus,
        eventMessage,
        ...requestInfo,
        metadata,
        eventAt: new Date()
      },
      { transaction: tx }
    );

    if (!txProvided) {
      await tx.commit();
    }

    return auditLog;
  } catch (error) {
    console.error("Failed to log audit event:", error);
    return null;
  }
};

module.exports = {
  logAuditEvent,
  parseRequestInfo
};

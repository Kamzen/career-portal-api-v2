# Audit Logging System

## Overview

The Career Portal API now includes a unified audit logging system that tracks user activities across the platform. Instead of creating separate tables for each action type, we use a single `auditLogs` table that can log any event type.

## Database Schema

### AuditLog Table

Stores all user activity events with device and request metadata.

**Key Fields:**

- `userId` - User ID (nullable for anonymous events like failed login with unknown email)
- `eventType` - Type of event (login, registration, password_reset, etc.)
- `eventStatus` - success, failure, or pending
- `eventMessage` - Human-readable description
- `ipAddress` - Client IP address
- `userAgent` - Raw user agent string
- `deviceType`, `deviceVendor`, `deviceModel` - Parsed device info
- `os`, `osVersion` - Operating system details
- `browser`, `browserVersion` - Browser details
- `platform` - From X-Platform header (web, ios, android, desktop)
- `appVersion` - From X-App-Version header
- `deviceId` - From X-Device-Id header (stable client identifier)
- `timezone` - Client timezone (e.g., Africa/Johannesburg)
- `metadata` - JSONB field for event-specific data
- `eventAt` - Timestamp of the event

**Indexes:**

- userId, eventType, eventStatus, eventAt, ipAddress

## Supported Event Types

### Currently Implemented

1. **login** - User sign in
   - Status: success | failure
   - Failure metadata: `{ failureReason: "email_not_found" | "invalid_password" }`

2. **registration** - New user account creation
   - Metadata: `{ userType: "student" | "employer" | "admin" }`

3. **password_reset_request** - Password reset email sent
4. **password_reset** - Password successfully changed
5. **email_verification** - Email verified
6. **account_deletion** - Account deleted
7. **profile_update** - Profile information changed
   - Metadata: `{ changes: ["email", "firstName", ...] }`

### Easily Extendable To

- `application_submitted` - Learner submitted application
- `application_reviewed` - Employer reviewed application
- `programme_window_created` - New programme window opened
- `document_uploaded` - User uploaded a document
- `employer_approved` - Admin approved employer account
- `programme_enrolled` - Student enrolled in programme
- Any other user action you want to track

## Usage

### Import the Logger

```javascript
const {
  logLogin,
  logFailedLogin,
  logRegistration,
  logPasswordResetRequest,
  logPasswordReset,
  logEmailVerification,
  logAccountDeletion,
  logProfileUpdate,
  logAuditEvent // Generic function for custom events
} = require("../utils/auditLogger");
```

### Log Events in Controllers

**Success Login:**

```javascript
await logLogin(user.id, req);
```

**Failed Login:**

```javascript
await logFailedLogin(user.id, "invalid_password", req);
// or for unknown email:
await logFailedLogin(null, "email_not_found", req);
```

**Registration:**

```javascript
await logRegistration(user.id, "student", req, transaction);
```

**Profile Update:**

```javascript
await logProfileUpdate(user.id, ["email", "firstName"], req);
```

**Custom Event:**

```javascript
await logAuditEvent({
  userId: user.id,
  eventType: "application_submitted",
  eventStatus: "success",
  eventMessage: "Applied to programme window",
  req,
  metadata: {
    programmeWindowId: "abc-123",
    programmeName: "Data Science Internship"
  },
  transaction: t // optional
});
```

## Frontend Integration

### Required (Automatic)

- **email** and **password** in request body
- **User-Agent** header (sent automatically by browsers/HTTP clients)
- IP address (extracted server-side from `x-forwarded-for` or connection)

### Optional Headers (Recommended)

Add these headers to provide richer logging:

```javascript
// Web (React/Vue/Angular)
await fetch("/api/auth/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Platform": "web",
    "X-App-Version": "1.2.3",
    "X-Device-Id": deviceId // Generate and persist locally
  },
  body: JSON.stringify({
    email,
    password,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  })
});

// React Native
await axios.post(
  "/api/auth/login",
  {
    email,
    password,
    timezone: RNLocalize.getTimeZone()
  },
  {
    headers: {
      "X-Platform": Platform.OS, // 'ios' or 'android'
      "X-App-Version": DeviceInfo.getVersion(),
      "X-Device-Id": await DeviceInfo.getUniqueId()
    }
  }
);
```

## Migration

Run the migration to create the `auditLogs` table:

```bash
npm run migrate
```

Or to run this specific migration:

```bash
npx sequelize-cli db:migrate --to 20260120000001-create-audit-log.js
```

## Querying Audit Logs

### Get User's Recent Activity

```javascript
const logs = await AuditLog.findAll({
  where: { userId: user.id },
  order: [["eventAt", "DESC"]],
  limit: 50
});
```

### Get Failed Login Attempts

```javascript
const failedLogins = await AuditLog.findAll({
  where: {
    eventType: "login",
    eventStatus: "failure",
    eventAt: {
      [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
    }
  }
});
```

### Get Activity by IP

```javascript
const activityByIP = await AuditLog.findAll({
  where: { ipAddress: "192.168.1.1" },
  order: [["eventAt", "DESC"]]
});
```

### Get All Registrations Today

```javascript
const registrations = await AuditLog.findAll({
  where: {
    eventType: "registration",
    eventAt: {
      [Op.gte]: new Date().setHours(0, 0, 0, 0)
    }
  },
  include: [
    {
      model: User,
      as: "user",
      attributes: ["id", "email", "firstName", "lastName", "userType"]
    }
  ]
});
```

## Benefits

1. **Single Source of Truth** - All user actions in one place
2. **Consistent Schema** - Same device/IP fields across all events
3. **Flexible** - JSONB metadata field for event-specific data
4. **Indexed** - Fast queries by user, event type, status, date, IP
5. **Scalable** - Easy to add new event types without schema changes
6. **Transaction-Safe** - Supports Sequelize transactions
7. **Non-Blocking** - Logging errors won't break the main flow

## Security & Privacy

- IP addresses and device info are logged for security monitoring
- Never log sensitive data (passwords, tokens, payment info) in metadata
- Consider data retention policies and GDPR compliance
- Add periodic cleanup for old audit logs if needed

## Future Enhancements

- Add endpoint to fetch user's own activity log
- Admin dashboard to monitor system-wide activity
- Alert system for suspicious patterns (e.g., many failed logins)
- Geo-location lookup from IP addresses
- Export audit logs to external security systems
- Rate limiting based on failed attempts per IP

# Changes Required to Use Approval History Table

## Problem

The `approvedBy`, `approvedAt`, `approvalStatus`, and `comment` fields have been removed from the `programmeWindows` table. These are now tracked in the `programmeWindowApprovals` table. All queries that reference these fields need to be updated.

## Solution: Add Approval History Include to All Queries

### 1. **getAllProgrammeWindows** (Line ~106)

Add approval history include to get the latest status:

```javascript
const programmeWindows = await ProgrammeWindow.findAll({
  limit,
  offset,
  order: [["dateCreated", "DESC"]],
  include: [
    {
      model: Programme,
      as: "programme",
      attributes: ["id", "title", "description", "duration"]
    },
    {
      model: User,
      as: "user",
      attributes: ["id", "firstName", "lastName", "email"]
    },
    {
      model: ProgrammeWindowApproval,
      as: "approvalHistory",
      attributes: ["approvalStatus", "dateCreated"],
      separate: true,
      limit: 1,
      order: [["dateCreated", "DESC"]]
    }
  ]
});
```

### 2. **getOpenProgrammeWindows** (Line ~145)

Add approval history and filter for published windows only:

```javascript
const where = {
  openDate: { [Op.lte]: currentDate },
  closeDate: { [Op.gte]: currentDate }
};

const programmeWindows = await ProgrammeWindow.findAll({
  where,
  limit,
  offset,
  order: [["openDate", "DESC"]],
  include: [
    {
      model: Programme,
      as: "programme",
      attributes: ["id", "title", "description", "duration"]
    },
    {
      model: ProgrammeWindowApproval,
      as: "approvalHistory",
      attributes: ["approvalStatus"],
      separate: true,
      limit: 1,
      order: [["dateCreated", "DESC"]],
      where: { approvalStatus: "published" }
    }
  ]
});

// Filter to only include windows with published status
const publishedWindows = programmeWindows.filter(
  (window) => window.approvalHistory && window.approvalHistory.length > 0
);
```

### 3. **getWindowApplications** (Line ~480)

Replace:

```javascript
approvalStatus: programmeWindow.approvalStatus;
```

With:

```javascript
approvalStatus: programmeWindow.approvalHistory &&
programmeWindow.approvalHistory.length > 0
  ? programmeWindow.approvalHistory[0].approvalStatus
  : "draft";
```

And add approval history to the query (Line ~436):

```javascript
const programmeWindow = await ProgrammeWindow.findByPk(id, {
  include: [
    {
      model: User,
      as: "user",
      attributes: ["id", "firstName", "lastName", "email"],
      include: [
        {
          model: EmployerInformation,
          as: "employerInformation",
          attributes: ["companyName", "industry", "contactNumber", "website"]
        }
      ]
    },
    {
      model: ProgrammeWindowApproval,
      as: "approvalHistory",
      attributes: ["approvalStatus"],
      separate: true,
      limit: 1,
      order: [["dateCreated", "DESC"]]
    }
  ]
});
```

### 4. **getWindowsByEmployerId** (Line ~531)

Add approval history include:

```javascript
const programmeWindows = await ProgrammeWindow.findAll({
  where: { userId: employerId },
  limit,
  offset,
  order: [["dateCreated", "DESC"]],
  include: [
    {
      model: Programme,
      as: "programme",
      attributes: ["id", "title", "description", "duration"]
    },
    {
      model: ProgrammeWindowApproval,
      as: "approvalHistory",
      attributes: ["approvalStatus", "comment", "dateCreated"],
      separate: true,
      limit: 1,
      order: [["dateCreated", "DESC"]]
    }
  ]
});
```

### 5. **submitWindowForApproval** (Line ~892)

Remove `approvalStatus` from attributes and add approval history:

```javascript
const [programmeWindow, admins] = await Promise.all([
  ProgrammeWindow.findByPk(id, {
    attributes: ["id", "userId", "programmeWindowName"],
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "firstName", "lastName", "email"],
        include: [
          {
            model: EmployerInformation,
            as: "employerInformation",
            attributes: ["companyName"]
          }
        ]
      },
      {
        model: ProgrammeWindowApproval,
        as: "approvalHistory",
        attributes: ["approvalStatus"],
        separate: true,
        limit: 1,
        order: [["dateCreated", "DESC"]]
      }
    ],
    transaction
  }),
  User.findAll({
    where: { userType: "admin" },
    attributes: ["email"],
    transaction
  })
]);

// Get current status from history
const currentStatus =
  programmeWindow.approvalHistory && programmeWindow.approvalHistory.length > 0
    ? programmeWindow.approvalHistory[0].approvalStatus
    : "draft";

// Status validation
if (currentStatus !== "draft") {
  throw new ApiError(
    `Programme window cannot be submitted. Current status: ${currentStatus}`,
    400
  );
}
```

Remove this line:

```javascript
programmeWindow.update({ approvalStatus: "submitted" }, { transaction }),
```

### 6. **approveProgrammeWindow** (Line ~1040)

Remove `approvalStatus` from attributes and add approval history:

```javascript
const programmeWindow = await ProgrammeWindow.findByPk(id, {
  attributes: ["id", "programmeWindowName", "userId"],
  include: [
    {
      model: User,
      as: "user",
      attributes: ["id", "firstName", "lastName", "email"],
      include: [
        {
          model: EmployerInformation,
          as: "employerInformation",
          attributes: ["companyName"]
        }
      ]
    },
    {
      model: ProgrammeWindowApproval,
      as: "approvalHistory",
      attributes: ["approvalStatus"],
      separate: true,
      limit: 1,
      order: [["dateCreated", "DESC"]]
    }
  ],
  transaction
});

// Get current status from history
const currentStatus =
  programmeWindow.approvalHistory && programmeWindow.approvalHistory.length > 0
    ? programmeWindow.approvalHistory[0].approvalStatus
    : "draft";

// Check if window is in submitted status
if (currentStatus !== "submitted") {
  throw new ApiError(
    `Programme window cannot be approved. Current status: ${currentStatus}`,
    400
  );
}
```

Remove this line:

```javascript
programmeWindow.update({ approvalStatus: "approved" }, { transaction }),
```

### 7. **rejectProgrammeWindow** (Line ~1147)

Same pattern as approve - remove `approvalStatus` from attributes, add approval history, and remove the update call.

### 8. **publishProgrammeWindow** (Line ~1252)

Remove `approvalStatus` from attributes and add approval history:

```javascript
const programmeWindow = await ProgrammeWindow.findByPk(id, {
  attributes: ["id", "programmeWindowName", "userId", "openDate", "closeDate"],
  include: [
    {
      model: ProgrammeWindowApproval,
      as: "approvalHistory",
      attributes: ["approvalStatus"],
      separate: true,
      limit: 1,
      order: [["dateCreated", "DESC"]]
    }
  ],
  transaction
});

// Get current status from history
const currentStatus =
  programmeWindow.approvalHistory && programmeWindow.approvalHistory.length > 0
    ? programmeWindow.approvalHistory[0].approvalStatus
    : "draft";

// Check if window is approved
if (currentStatus !== "approved") {
  throw new ApiError(
    `Programme window cannot be published. Current status: ${currentStatus}. Only approved windows can be published.`,
    400
  );
}
```

Remove this line:

```javascript
programmeWindow.update({ approvalStatus: "published" }, { transaction }),
```

### 9. **getProgrammeWindowById** (Already updated correctly!)

This method already includes the full approval history with user details. Optionally, you can add a computed field for the current status in the response:

```javascript
if (!programmeWindow) {
  throw new ApiError("Programme window not found", 404);
}

// Add current approval status to response
const currentApprovalStatus =
  programmeWindow.approvalHistory && programmeWindow.approvalHistory.length > 0
    ? programmeWindow.approvalHistory[0].approvalStatus
    : "draft";

const responseData = {
  ...programmeWindow.toJSON(),
  currentApprovalStatus
};

return res
  .status(200)
  .json(
    ApiResp(
      "Programme window fetched successfully",
      "programmeWindow",
      responseData
    )
  );
```

## Key Points

1. **Always include approval history** when querying programme windows
2. **Use `separate: true`** to avoid Sequelize issues with nested ordering
3. **Derive current status** from the latest (first) approval history record
4. **Remove all direct updates** to `approvalStatus` field - only create new approval history records
5. **Default to "draft"** if no approval history exists

## Database Migration Reminder

Make sure to run migrations to:

1. Remove `approvedBy`, `approvedAt`, `approvalStatus`, `comment` from `programmeWindows` table
2. Create `programmeWindowApprovals` table

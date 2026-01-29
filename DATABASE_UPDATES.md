# Database Updates and Maintenance

This document tracks database schema updates and maintenance operations for the Career Portal API.

---

## Table: `users`

### Add Missing Columns

If the `users` table is missing the following columns, run this SQL to add them:

```sql
-- Add columns to users table
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS "isEmailConfirmed" BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS "emailVerificationCode" TEXT,
ADD COLUMN IF NOT EXISTS "emailVerificationExpires" TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

### Update Existing Admin Users

After adding the columns, update all existing admin users to have active and verified status:

```sql
-- Update existing admin users
UPDATE public.users
SET "isActive" = true,
    "isEmailConfirmed" = true
WHERE "userType" = 'admin';
```

---

## Table: `addresses`

### Add Missing Columns

If the `addresses` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to addresses table
ALTER TABLE public.addresses
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `studentInformations`

### Add Missing Columns

If the `studentInformations` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to studentInformations table
ALTER TABLE public."studentInformations"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `basicEducations`

### Add Missing Columns

If the `basicEducations` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to basicEducations table
ALTER TABLE public."basicEducations"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

If the `basicEducations` table is missing the `subjects` column, run this SQL to add it:

```sql
-- Add subjects column to basicEducations table
ALTER TABLE public."basicEducations"
ADD COLUMN IF NOT EXISTS subjects JSON DEFAULT '[]';

-- Drop password allow null
ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL;
```

---

## Table: `tertiaryEducations`

### Add Missing Columns

If the `tertiaryEducations` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to tertiaryEducations table
ALTER TABLE public."tertiaryEducations"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `professionalSkills`

### Add Missing Columns

If the `professionalSkills` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to professionalSkills table
ALTER TABLE public."professionalSkills"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `documents`

### Add Missing Columns

If the `documents` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to documents table
ALTER TABLE public.documents
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `certificateAndTranings`

### Add Missing Columns

If the `certificateAndTranings` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to certificateAndTranings table
ALTER TABLE public."certificateAndTranings"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `programmes`

### Add Missing Columns

If the `programmes` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to programmes table
ALTER TABLE public.programmes
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `learnerProgrammes`

### Add Missing Columns

If the `learnerProgrammes` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to learnerProgrammes table
ALTER TABLE public."learnerProgrammes"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `employerFilters`

### Add Missing Columns

If the `employerFilters` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to employerFilters table
ALTER TABLE public."employerFilters"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `programmeWindows`

### Add Missing Columns

If the `programmeWindows` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to programmeWindows table
ALTER TABLE public."programmeWindows"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `employerInformations`

### Add Missing Columns

If the `employerInformations` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to employerInformations table
ALTER TABLE public."employerInformations"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `employerApprovals`

### Add Missing Columns

If the `employerApprovals` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to employerApprovals table
ALTER TABLE public."employerApprovals"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `programmeWindowDocuments`

### Add Missing Columns

If the `programmeWindowDocuments` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to programmeWindowDocuments table
ALTER TABLE public."programmeWindowDocuments"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `learnerApplications`

### Add Missing Columns

If the `learnerApplications` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to learnerApplications table
ALTER TABLE public."learnerApplications"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `learnerApplicationDocuments`

### Add Missing Columns

If the `learnerApplicationDocuments` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to learnerApplicationDocuments table
ALTER TABLE public."learnerApplicationDocuments"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `applicationComments`

### Add Missing Columns

If the `applicationComments` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to applicationComments table
ALTER TABLE public."applicationComments"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `applicationQuestions`

### Add Missing Columns

If the `applicationQuestions` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to applicationQuestions table
ALTER TABLE public."applicationQuestions"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `applicationAnswers`

### Add Missing Columns

If the `applicationAnswers` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to applicationAnswers table
ALTER TABLE public."applicationAnswers"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `notifications`

### Add Missing Columns

If the `notifications` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to notifications table
ALTER TABLE public.notifications
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Table: `programmeWindowApprovals`

### Add Missing Columns

If the `programmeWindowApprovals` table is missing the `status` column, run this SQL to add it:

```sql
-- Add status column to programmeWindowApprovals table
ALTER TABLE public."programmeWindowApprovals"
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
```

---

## Run All Updates at Once

To add the `status` column to all tables that don't have it, you can run this comprehensive SQL script:

```sql
-- Add status column to all tables
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS "isEmailConfirmed" BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS "emailVerificationCode" TEXT,
ADD COLUMN IF NOT EXISTS "emailVerificationExpires" TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';

ALTER TABLE public.addresses ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."studentInformations" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."basicEducations" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."tertiaryEducations" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."professionalSkills" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."certificateAndTranings" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public.programmes ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."learnerProgrammes" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."employerFilters" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."programmeWindows" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."employerInformations" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."employerApprovals" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."programmeWindowDocuments" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."learnerApplications" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."learnerApplicationDocuments" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."applicationComments" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."applicationQuestions" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."applicationAnswers" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."programmeWindowApprovals" ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public."basicEducations"
ADD COLUMN IF NOT EXISTS subjects JSON DEFAULT '[]'
```

---

## New Tables Added to Schema

The following tables were added in November 2024 migrations and did not exist in the original schema:

### Tables Added (November 2024)

- `programmeWindows` - Created via migration `20241111000000-create-programme-window.js`
- `employerInformations` - Created via migration `20241112000000-create-employer-information.js`
- `employerApprovals` - Created via migration `20241112000004-create-employer-approval.js`
- `programmeWindowDocuments` - Created via migration `20241113000000-create-programme-window-document.js`
- `learnerApplications` - Created via migration `20241113000001-create-learner-application.js`
- `learnerApplicationDocuments` - Created via migration `20241113000002-create-learner-application-document.js`
- `applicationComments` - Created via migration `20241113000003-create-application-comment.js`
- `applicationQuestions` - Created via migration `20241113000004-create-application-question.js`
- `applicationAnswers` - Created via migration `20241113000005-create-application-answer.js`
- `notifications` - Created via migration `20241113000006-create-notification.js`
- `programmeWindowApprovals` - Created via migration `20241115000000-create-programme-window-approval.js`

**Note:** These tables should already have the `status` column defined in their migration files with `TEXT NOT NULL DEFAULT 'active'`. The ALTER TABLE statements above are provided for databases that may have been created before these migrations were run.

### Original Tables (June 2023)

The following tables were part of the original schema and may need the `status` column added:

- `users`
- `studentInformations`
- `addresses`
- `basicEducations`
- `tertiaryEducations`
- `professionalSkills`
- `documents`
- `certificateAndTranings`
- `programmes`
- `learnerProgrammes`
- `employerFilters`

---

## Create New Tables (November 2024)

If these tables don't exist in your database, run this SQL to create them:

```sql
-- 1. Create programmeWindows table
CREATE TABLE IF NOT EXISTS public."programmeWindows" (
    id UUID PRIMARY KEY,
    "programmeId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "programmeWindowName" TEXT NOT NULL,
    description TEXT,
    "openDate" TIMESTAMP WITH TIME ZONE NOT NULL,
    "closeDate" TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("programmeId") REFERENCES public.programmes(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 2. Create employerInformations table
CREATE TABLE IF NOT EXISTS public."employerInformations" (
    id UUID PRIMARY KEY,
    "companyName" TEXT NOT NULL,
    "registrationNumber" TEXT,
    industry TEXT,
    "companySize" TEXT,
    "contactNumber" TEXT,
    website TEXT,
    "userId" UUID NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 3. Create employerApprovals table
CREATE TABLE IF NOT EXISTS public."employerApprovals" (
    id UUID PRIMARY KEY,
    "employerId" UUID NOT NULL,
    "approvedBy" UUID NOT NULL,
    "approvalStatus" TEXT NOT NULL,
    comments TEXT,
    "approvedAt" TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("employerId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("approvedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 4. Create programmeWindowDocuments table
CREATE TABLE IF NOT EXISTS public."programmeWindowDocuments" (
    id UUID PRIMARY KEY,
    "programmeWindowId" UUID NOT NULL,
    "documentName" TEXT NOT NULL,
    "documentDescription" TEXT,
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("programmeWindowId") REFERENCES public."programmeWindows"(id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 5. Create learnerApplications table
CREATE TABLE IF NOT EXISTS public."learnerApplications" (
    id UUID PRIMARY KEY,
    "programmeWindowId" UUID NOT NULL,
    "learnerId" UUID NOT NULL,
    "applicationStatus" TEXT NOT NULL DEFAULT 'pending',
    "reviewedBy" UUID,
    "reviewedAt" TIMESTAMP WITH TIME ZONE,
    "reviewComments" TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("programmeWindowId") REFERENCES public."programmeWindows"(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("learnerId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("reviewedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL
);

-- 6. Create learnerApplicationDocuments table
CREATE TABLE IF NOT EXISTS public."learnerApplicationDocuments" (
    id UUID PRIMARY KEY,
    "learnerApplicationId" UUID NOT NULL,
    "programmeWindowDocumentId" UUID NOT NULL,
    "documentName" TEXT NOT NULL,
    "documentPath" TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("learnerApplicationId") REFERENCES public."learnerApplications"(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("programmeWindowDocumentId") REFERENCES public."programmeWindowDocuments"(id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 7. Create applicationComments table
CREATE TABLE IF NOT EXISTS public."applicationComments" (
    id UUID PRIMARY KEY,
    "learnerApplicationId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    comment TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("learnerApplicationId") REFERENCES public."learnerApplications"(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 8. Create applicationQuestions table
CREATE TABLE IF NOT EXISTS public."applicationQuestions" (
    id UUID PRIMARY KEY,
    "programmeWindowId" UUID NOT NULL,
    "questionText" TEXT NOT NULL,
    "questionType" TEXT NOT NULL,
    options JSONB,
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("programmeWindowId") REFERENCES public."programmeWindows"(id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 9. Create applicationAnswers table
CREATE TABLE IF NOT EXISTS public."applicationAnswers" (
    id UUID PRIMARY KEY,
    "learnerApplicationId" UUID NOT NULL,
    "applicationQuestionId" UUID NOT NULL,
    "answerText" TEXT,
    "answerFile" TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("learnerApplicationId") REFERENCES public."learnerApplications"(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("applicationQuestionId") REFERENCES public."applicationQuestions"(id) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 10. Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY,
    "recipientId" UUID,
    "senderId" UUID,
    "notificationType" TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    "referenceId" UUID,
    "referenceType" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP WITH TIME ZONE,
    "actionUrl" TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY ("recipientId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("senderId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL
);

-- 11. Create programmeWindowApprovals table
CREATE TABLE IF NOT EXISTS public."programmeWindowApprovals" (
    id UUID PRIMARY KEY,
    "programmeWindowId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "approvalStatus" TEXT NOT NULL,
    comment TEXT,
    "dateCreated" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dateUpdated" TIMESTAMP WITH TIME ZONE,
    FOREIGN KEY ("programmeWindowId") REFERENCES public."programmeWindows"(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE
);

--12. Create auditLogs table
-- Drop the old loginHistories table
DROP TABLE IF EXISTS "loginHistories" CASCADE;

-- Create the new auditLogs table
CREATE TABLE "auditLogs" (
  id UUID PRIMARY KEY,
  "userId" UUID REFERENCES "users"(id) ON UPDATE CASCADE ON DELETE CASCADE,
  "eventType" TEXT NOT NULL,
  "eventStatus" TEXT NOT NULL DEFAULT 'success',
  "eventMessage" TEXT,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "deviceType" TEXT,
  "deviceVendor" TEXT,
  "deviceModel" TEXT,
  os TEXT,
  "osVersion" TEXT,
  browser TEXT,
  "browserVersion" TEXT,
  platform TEXT,
  "appVersion" TEXT,
  "deviceId" TEXT,
  timezone TEXT,
  metadata JSONB,
  "eventAt" TIMESTAMP NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  "dateCreated" TIMESTAMP NOT NULL,
  "dateUpdated" TIMESTAMP NOT NULL
);

-- Create indexes for faster queries
CREATE INDEX idx_auditlogs_userid ON "auditLogs"("userId");
CREATE INDEX idx_auditlogs_eventtype ON "auditLogs"("eventType");
CREATE INDEX idx_auditlogs_eventstatus ON "auditLogs"("eventStatus");
CREATE INDEX idx_auditlogs_eventat ON "auditLogs"("eventAt");
CREATE INDEX idx_auditlogs_ipaddress ON "auditLogs"("ipAddress");
```

### Notes on Table Creation:

- All tables include `status` column with default value `'active'`
- Foreign key relationships are properly defined with CASCADE actions
- Primary keys use UUID type
- Timestamp columns use `TIMESTAMP WITH TIME ZONE` type
- `programmeWindowApprovals` table missing status column in original migration

-- Remove old approval columns from programmeWindows table
ALTER TABLE "programmeWindows" 
  DROP COLUMN IF EXISTS "approvedBy",
  DROP COLUMN IF EXISTS "approvedAt",
  DROP COLUMN IF EXISTS "approvalStatus",
  DROP COLUMN IF EXISTS "comment";

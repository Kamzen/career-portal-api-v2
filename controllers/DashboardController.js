const { Op, fn, col, literal } = require("sequelize");
const {
  sequelize,
  User,
  StudentInformation,
  EmployerInformation,
  Programme,
  ProgrammeWindow,
  LearnerApplication,
  ApplicationQuestion,
  EmployerApproval,
  ProgrammeWindowApproval,
  Notification,
  LearnerProgramme,
  AuditLog
} = require("../models");
const { ApiError, ApiResp } = require("../utils/Response");
const { fixProfileProgress } = require("../utils/fixProfileProgress");
const { logAuditEvent } = require("../utils/auditLogger");

/**
 * @Author Themba Makamu
 * @Date December 18, 2024
 * @Controller - Dashboard controller for analytics and statistics
 */

const DashboardController = {
  /**
   * Get Admin Dashboard Statistics
   * Fetches comprehensive overview for admin users
   */
  getAdminDashboard: async (req, res, next) => {
    try {
      // Execute all queries in parallel for optimal performance
      const [
        totalProgrammes,
        totalProgrammeWindows,
        totalEmployers,
        totalLearners,
        totalApplications,
        applicantsByProgramme,
        learnersByRace,
        learnersByProgrammeInterest,
        learnersByProvince,
        applicantsOverTime,
        programmeWindowsTable,
        auditByPlatform,
        auditByOS,
        loginSummary,
        loginByTimezone,
        // New: users by browser (distinct users)
        usersByBrowser,
        // New: device category distinct users (android, iphone, desktop, macos)
        deviceCategoryCounts,
        // New: distinct successful logins in last 31 days grouped by platform
        distinctLast31ByPlatform,
        // New: total distinct successful logins in last 31 days across all platforms
        distinctLast31Total
      ] = await Promise.all([
        // 1. Total number of programmes
        Programme.count(),

        // 2. Total number of programme windows
        ProgrammeWindow.count(),

        // 3. Total number of employers
        User.count({
          where: { userType: "employer" }
        }),

        // 4. Total number of learners
        User.count({
          where: { userType: "student" }
        }),

        // 5. Total number of applications
        LearnerApplication.count(),

        // 6. Number of applicants by programme window (for graph)
        sequelize.query(
          `
          SELECT 
            pw.id as programme_window_id,
            pw."programmeWindowName" as programme_window_name,
            p.title as programme_name,
            COUNT(DISTINCT la."learnerId") as applicant_count
          FROM "programmeWindows" pw
          INNER JOIN "programmes" p ON pw."programmeId" = p.id
          LEFT JOIN "learnerApplications" la ON pw.id = la."programmeWindowId"
          GROUP BY pw.id, pw."programmeWindowName", p.title
          ORDER BY applicant_count DESC
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 7. Learners by race (for graph)
        StudentInformation.findAll({
          attributes: [
            "race",
            [fn("COUNT", col("StudentInformation.id")), "count"]
          ],
          where: {
            race: { [Op.ne]: null }
          },
          group: ["race"],
          raw: true
        }),

        // 8. Learners by programme interests (from learnerProgrammes table)
        sequelize.query(
          `
          SELECT 
            p.id as programme_id,
            p.title as programme_name,
            COUNT(DISTINCT lp."userId") as learner_count
          FROM "learnerProgrammes" lp
          INNER JOIN "programmes" p ON lp."programmeId" = p.id
          WHERE lp.status = 'active'
          GROUP BY p.id, p.title
          ORDER BY learner_count DESC
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 9. Learners by province (from addresses table)
        sequelize.query(
          `
          WITH provinces AS (
            SELECT unnest(ARRAY[
              'Eastern Cape', 
              'Free State', 
              'Gauteng', 
              'KwaZulu-Natal', 
              'Limpopo', 
              'Mpumalanga', 
              'Northern Cape', 
              'North West', 
              'Western Cape'
            ]) as province
          ),
          learner_provinces AS (
            SELECT 
              CASE 
                WHEN UPPER(TRIM(a.province)) IN (
                  'EASTERN CAPE', 
                  'FREE STATE', 
                  'GAUTENG', 
                  'KWAZULU-NATAL', 
                  'LIMPOPO', 
                  'MPUMALANGA', 
                  'NORTHERN CAPE', 
                  'NORTH WEST', 
                  'WESTERN CAPE'
                ) THEN 
                  CASE UPPER(TRIM(a.province))
                    WHEN 'EASTERN CAPE' THEN 'Eastern Cape'
                    WHEN 'FREE STATE' THEN 'Free State'
                    WHEN 'GAUTENG' THEN 'Gauteng'
                    WHEN 'KWAZULU-NATAL' THEN 'KwaZulu-Natal'
                    WHEN 'LIMPOPO' THEN 'Limpopo'
                    WHEN 'MPUMALANGA' THEN 'Mpumalanga'
                    WHEN 'NORTHERN CAPE' THEN 'Northern Cape'
                    WHEN 'NORTH WEST' THEN 'North West'
                    WHEN 'WESTERN CAPE' THEN 'Western Cape'
                  END
                ELSE 'Other'
              END as province,
              a."userId"
            FROM addresses a
            INNER JOIN users u ON a."userId" = u.id
            WHERE u."userType" = 'student'
            AND a.province IS NOT NULL
            AND TRIM(a.province) != ''
          )
          SELECT 
            p.province,
            COALESCE(COUNT(DISTINCT lp."userId"), 0) as learner_count
          FROM provinces p
          LEFT JOIN learner_provinces lp ON p.province = lp.province
          GROUP BY p.province
          UNION ALL
          SELECT 
            'Other' as province,
            COUNT(DISTINCT "userId") as learner_count
          FROM learner_provinces
          WHERE province = 'Other'
          ORDER BY learner_count DESC
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 10. Applicants over time by financial year (April - March)
        sequelize.query(
          `
          SELECT 
            CASE 
              WHEN EXTRACT(MONTH FROM la."dateCreated") >= 4 
              THEN EXTRACT(YEAR FROM la."dateCreated")
              ELSE EXTRACT(YEAR FROM la."dateCreated") - 1
            END as financial_year,
            TO_CHAR(la."dateCreated", 'YYYY-MM') as month,
            COUNT(DISTINCT la."learnerId") as applicant_count,
            COUNT(la.id) as application_count
          FROM "learnerApplications" la
          GROUP BY financial_year, month
          ORDER BY month DESC
          LIMIT 36
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 11. Programme Windows Table with details
        sequelize.query(
          `
          SELECT 
            pw.id,
            pw."programmeWindowName" as programme_window,
            p.title as programme_title,
            u."firstName" || ' ' || u."lastName" as employer_name,
            ei."companyName" as company_name,
            pw.status,
            COUNT(DISTINCT la.id) as applicant_count,
            pw."dateCreated" as date_posted,
            pw."closeDate" as date_closed,
            pw."openDate" as date_opened
          FROM "programmeWindows" pw
          INNER JOIN "programmes" p ON pw."programmeId" = p.id
          INNER JOIN "users" u ON pw."userId" = u.id
          LEFT JOIN "employerInformations" ei ON u.id = ei."userId"
          LEFT JOIN "learnerApplications" la ON pw.id = la."programmeWindowId"
          GROUP BY 
            pw.id, 
            pw."programmeWindowName",
            p.title,
            u."firstName",
            u."lastName",
            ei."companyName",
            pw.status,
            pw."dateCreated",
            pw."closeDate",
            pw."openDate"
          ORDER BY pw."dateCreated" DESC
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),
        // 12. Audit logs grouped by platform
        sequelize.query(
          `
          SELECT
            platform,
            COUNT(*) as count
          FROM "auditLogs"
          GROUP BY platform
          ORDER BY count DESC
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 13. Audit logs grouped by OS
        sequelize.query(
          `
          SELECT
            os,
            COUNT(*) as count
          FROM "auditLogs"
          GROUP BY os
          ORDER BY count DESC
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 14. Login events summary (success vs failure)
        sequelize.query(
          `
          SELECT
            "eventStatus",
            COUNT(*) as count
          FROM "auditLogs"
          WHERE "eventType" = 'login'
          GROUP BY "eventStatus"
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 15. Login events by timezone (success vs failure)
        sequelize.query(
          `
          SELECT
            COALESCE(timezone, 'Unknown') as timezone,
            SUM(CASE WHEN "eventStatus" = 'success' THEN 1 ELSE 0 END) as success_count,
            SUM(CASE WHEN "eventStatus" = 'failure' THEN 1 ELSE 0 END) as failure_count,
            COUNT(*) as total
          FROM "auditLogs"
          WHERE "eventType" = 'login'
          GROUP BY COALESCE(timezone, 'Unknown')
          ORDER BY total DESC
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 16. Users by browser (distinct users who had successful logins)
        sequelize.query(
          `
          SELECT
            COALESCE("browser", 'Unknown') as browser,
            COUNT(DISTINCT "userId") as users
          FROM "auditLogs"
          WHERE "eventType" = 'login' AND "eventStatus" = 'success'
          GROUP BY "browser"
          ORDER BY users DESC
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 17. Device category distinct users (android, iphone, desktop, macos)
        sequelize.query(
          `
          SELECT
            COUNT(DISTINCT CASE WHEN LOWER(COALESCE("os", '')) LIKE '%android%' THEN "userId" END) AS android_users,
            COUNT(DISTINCT CASE WHEN LOWER(COALESCE("os", '')) LIKE '%ios%' OR LOWER(COALESCE("deviceModel", '')) LIKE '%iphone%' THEN "userId" END) AS iphone_users,
            COUNT(DISTINCT CASE WHEN LOWER(COALESCE("deviceType", '')) = 'desktop' OR LOWER(COALESCE("platform", '')) LIKE '%windows%' OR LOWER(COALESCE("platform", '')) LIKE '%linux%' THEN "userId" END) AS desktop_users,
            COUNT(DISTINCT CASE WHEN LOWER(COALESCE("os", '')) LIKE '%mac%' OR LOWER(COALESCE("platform", '')) LIKE '%mac%' THEN "userId" END) AS macos_users,
            COUNT(DISTINCT "userId") AS total_distinct_users
          FROM "auditLogs"
          WHERE "eventType" = 'login' AND "eventStatus" = 'success'
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 18. Distinct successful logins grouped by platform in last 31 days
        sequelize.query(
          `
          SELECT
            COALESCE(platform, 'Unknown') as platform,
            COUNT(DISTINCT "userId") as distinct_users
          FROM "auditLogs"
          WHERE "eventType" = 'login'
            AND "eventStatus" = 'success'
            AND "eventAt" >= NOW() - INTERVAL '31 days'
          GROUP BY COALESCE(platform, 'Unknown')
          ORDER BY distinct_users DESC
          `,
          { type: sequelize.QueryTypes.SELECT }
        ),

        // 19. Total distinct successful logins across all platforms in last 31 days
        sequelize.query(
          `
          SELECT
            COUNT(DISTINCT "userId") as total_distinct
          FROM "auditLogs"
          WHERE "eventType" = 'login'
            AND "eventStatus" = 'success'
            AND "eventAt" >= NOW() - INTERVAL '31 days'
          `,
          { type: sequelize.QueryTypes.SELECT }
        )
      ]);

      // Format learners by race data
      const formattedLearnersByRace = learnersByRace.map((item) => ({
        race: item.race,
        count: parseInt(item.count)
      }));

      // Format applicants over time by financial year
      const formattedApplicantsOverTime = applicantsOverTime.reduce(
        (acc, item) => {
          const fyKey = `FY${item.financial_year}/${
            parseInt(item.financial_year) + 1
          }`;
          if (!acc[fyKey]) {
            acc[fyKey] = {
              financialYear: fyKey,
              months: [],
              totalApplicants: 0,
              totalApplications: 0
            };
          }
          acc[fyKey].months.push({
            month: item.month,
            applicants: parseInt(item.applicant_count),
            applications: parseInt(item.application_count)
          });
          acc[fyKey].totalApplicants += parseInt(item.applicant_count);
          acc[fyKey].totalApplications += parseInt(item.application_count);
          return acc;
        },
        {}
      );

      // Format programme windows table data
      const formattedProgrammeWindowsTable = programmeWindowsTable.map(
        (window) => ({
          id: window.id,
          programmeWindow: window.programme_window,
          programme: window.programme_title,
          employer: window.company_name || window.employer_name,
          status: window.status,
          applicantCount: parseInt(window.applicant_count),
          datePosted: window.date_posted,
          dateClosed: window.date_closed,
          dateOpened: window.date_opened
        })
      );

      // Format audit results
      const auditByPlatformFormatted = (auditByPlatform || []).map((item) => ({
        platform: item.platform || "Unknown",
        count: parseInt(item.count || 0)
      }));

      const auditByOSFormatted = (auditByOS || []).map((item) => ({
        os: item.os || "Unknown",
        count: parseInt(item.count || 0)
      }));

      const loginByTimezoneFormatted = (loginByTimezone || []).map((item) => ({
        timezone: item.timezone,
        successCount: parseInt(item.success_count || 0),
        failureCount: parseInt(item.failure_count || 0),
        total: parseInt(item.total || 0)
      }));

      // Format overall login summary
      const loginSummaryFormatted = { success: 0, failure: 0, total: 0 };
      (loginSummary || []).forEach((row) => {
        const status = (row.eventStatus || "").toLowerCase();
        const cnt = parseInt(row.count || 0);
        if (status === "success") loginSummaryFormatted.success += cnt;
        else if (status === "failure") loginSummaryFormatted.failure += cnt;
        loginSummaryFormatted.total += cnt;
      });

      // Format users by browser
      const usersByBrowserFormatted = (usersByBrowser || []).map((row) => ({
        browser: row.browser || "Unknown",
        users: parseInt(row.users || 0)
      }));

      // Format device category counts (query returns single-row array)
      const deviceCategory = (deviceCategoryCounts &&
        deviceCategoryCounts[0]) || {
        android_users: 0,
        iphone_users: 0,
        desktop_users: 0,
        macos_users: 0,
        total_distinct_users: 0
      };

      const deviceCategoryFormatted = {
        android: parseInt(deviceCategory.android_users || 0),
        iphone: parseInt(deviceCategory.iphone_users || 0),
        desktop: parseInt(deviceCategory.desktop_users || 0),
        macos: parseInt(deviceCategory.macos_users || 0),
        totalDistinctUsers: parseInt(deviceCategory.total_distinct_users || 0)
      };

      // Format distinct successful logins in last 31 days by platform
      const distinctLast31ByPlatformFormatted = (
        distinctLast31ByPlatform || []
      ).map((row) => ({
        platform: row.platform || "Unknown",
        distinctUsers: parseInt(row.distinct_users || 0)
      }));

      // Total distinct successful logins across all platforms in last 31 days
      const distinctLast31TotalValue =
        (distinctLast31Total &&
          distinctLast31Total[0] &&
          parseInt(distinctLast31Total[0].total_distinct || 0)) ||
        0;

      // Build response
      const dashboardData = {
        // Overview metrics
        overview: {
          totalProgrammes,
          totalProgrammeWindows,
          totalEmployers,
          totalLearners,
          totalApplications
        },

        // Graph: Number of applicants by programme window
        applicantsByProgramme: applicantsByProgramme.map((item) => ({
          programmeWindowId: item.programme_window_id,
          programmeWindowName: item.programme_window_name,
          programmeName: item.programme_name,
          applicantCount: parseInt(item.applicant_count)
        })),

        // Graph: Learners by race
        learnersByRace: formattedLearnersByRace,

        // Graph: Learners by programme interests
        learnersByProgrammeInterest: learnersByProgrammeInterest.map(
          (item) => ({
            programmeId: item.programme_id,
            programmeName: item.programme_name,
            learnerCount: parseInt(item.learner_count)
          })
        ),

        // Graph: Learners by province
        learnersByProvince: learnersByProvince.map((item) => ({
          province: item.province,
          learnerCount: parseInt(item.learner_count)
        })),

        // Graph: Applicants over time by financial year
        applicantsOverTime: Object.values(formattedApplicantsOverTime),

        // Programme Windows Table
        programmeWindowsTable: formattedProgrammeWindowsTable,
        // Audit summaries
        audit: {
          byPlatform: auditByPlatformFormatted,
          byOS: auditByOSFormatted,
          loginSummary: loginSummaryFormatted,
          loginByTimezone: loginByTimezoneFormatted,
          browsers: usersByBrowserFormatted,
          deviceCategories: deviceCategoryFormatted,
          distinctLast31ByPlatform: distinctLast31ByPlatformFormatted,
          distinctLast31Total: distinctLast31TotalValue
        }
      };

      return res
        .status(200)
        .json(
          ApiResp(
            "Admin dashboard data fetched successfully",
            "data",
            dashboardData
          )
        );
    } catch (error) {
      console.error("Admin Dashboard Error:", error);
      next(new ApiError("Failed to fetch admin dashboard data", 500));
    }
  },

  /**
   * Get Employer Dashboard Statistics
   * Fetches employer-specific metrics with application trends, learner demographics, and performance analytics
   */
  getEmployerDashboard: async (req, res, next) => {
    try {
      const employerId = req.user.id;

      // Execute all queries in parallel
      const [
        employerInfo,
        programmeWindows,
        applicationStats,
        recentApplications,
        unreadNotifications,
        applicationTrends,
        learnerDemographics,
        windowPerformance,
        expiringWindows,
        hiringPipeline,
        topPerformingWindows,
        engagementMetrics
      ] = await Promise.all([
        // Employer Information with approval status
        EmployerInformation.findOne({
          where: { userId: employerId },
          include: [
            {
              model: User,
              attributes: ["firstName", "lastName", "email", "isActive"]
            }
          ]
        }),

        // Programme Windows created by this employer
        ProgrammeWindow.findAll({
          where: { userId: employerId },
          attributes: [
            "status",
            [fn("COUNT", col("ProgrammeWindow.id")), "count"]
          ],
          group: ["status"],
          raw: true
        }),

        // Application statistics for employer's programme windows
        sequelize.query(
          `
          SELECT 
            la."applicationStatus",
            COUNT(*) as count
          FROM "learnerApplications" la
          INNER JOIN "programmeWindows" pw ON la."programmeWindowId" = pw.id
          WHERE pw."userId" = :employerId
          GROUP BY la."applicationStatus"
          `,
          {
            replacements: { employerId },
            type: sequelize.QueryTypes.SELECT
          }
        ),

        // Recent applications (last 5)
        sequelize
          .query(
            `
          SELECT 
            la.id,
            la."applicationStatus",
            la."dateCreated",
            u."firstName",
            u."lastName",
            u.email,
            pw."programmeWindowName",
            p.title as programme_title
          FROM "learnerApplications" la
          INNER JOIN "programmeWindows" pw ON la."programmeWindowId" = pw.id
          LEFT JOIN users u ON la."learnerId" = u.id
          LEFT JOIN "programmes" p ON pw."programmeId" = p.id
          WHERE pw."userId" = :employerId
          ORDER BY la."dateCreated" DESC
          LIMIT 5
          `,
            {
              replacements: { employerId },
              type: sequelize.QueryTypes.SELECT
            }
          )
          .catch((err) => {
            console.error("Error fetching recent applications:", err);
            return [];
          }),

        // Unread notifications count
        Notification.count({
          where: {
            recipientId: employerId,
            isRead: false
          }
        }).catch((err) => {
          console.error("Error counting notifications:", err);
          return 0;
        }),

        // Application trends (last 8 weeks)
        sequelize
          .query(
            `
          SELECT 
            DATE_TRUNC('week', la."dateCreated")::DATE as week,
            COUNT(*) as application_count
          FROM "learnerApplications" la
          INNER JOIN "programmeWindows" pw ON la."programmeWindowId" = pw.id
          WHERE pw."userId" = :employerId
            AND la."dateCreated" >= NOW() - INTERVAL '56 days'
          GROUP BY DATE_TRUNC('week', la."dateCreated")
          ORDER BY week DESC
          `,
            {
              replacements: { employerId },
              type: sequelize.QueryTypes.SELECT
            }
          )
          .catch(() => []),

        // Learner demographics (race breakdown of applicants)
        sequelize
          .query(
            `
          SELECT 
            si.race,
            COUNT(DISTINCT u.id) as learner_count
          FROM "learnerApplications" la
          INNER JOIN "programmeWindows" pw ON la."programmeWindowId" = pw.id
          INNER JOIN users u ON la."learnerId" = u.id
          LEFT JOIN "studentInformations" si ON u.id = si."userId"
          WHERE pw."userId" = :employerId
          GROUP BY si.race
          ORDER BY learner_count DESC
          `,
            {
              replacements: { employerId },
              type: sequelize.QueryTypes.SELECT
            }
          )
          .catch(() => []),

        // Programme window performance with fill rate
        sequelize
          .query(
            `
          SELECT 
            pw.id,
            pw."programmeWindowName",
            p.title as programme_name,
            pw."numberOfPositions" as positions_available,
            COUNT(DISTINCT la.id) as total_applications,
            COUNT(DISTINCT CASE WHEN la."applicationStatus" = 'shortlisted' THEN la.id END) as shortlisted_count,
            COUNT(DISTINCT CASE WHEN la."applicationStatus" = 'rejected' THEN la.id END) as rejected_count,
            pw."openDate",
            pw."closeDate",
            ROUND(100.0 * COUNT(DISTINCT la.id) / NULLIF(pw."numberOfPositions", 0), 2) as fill_rate
          FROM "programmeWindows" pw
          LEFT JOIN "programmes" p ON pw."programmeId" = p.id
          LEFT JOIN "learnerApplications" la ON pw.id = la."programmeWindowId"
          WHERE pw."userId" = :employerId
          GROUP BY pw.id, pw."programmeWindowName", p.title, pw."numberOfPositions", pw."openDate", pw."closeDate"
          ORDER BY pw."dateCreated" DESC
          LIMIT 10
          `,
            {
              replacements: { employerId },
              type: sequelize.QueryTypes.SELECT
            }
          )
          .catch(() => []),

        // Expiring windows (closing in next 7 days)
        sequelize
          .query(
            `
          SELECT 
            pw.id,
            pw."programmeWindowName",
            p.title as programme_name,
            pw."closeDate",
            COUNT(DISTINCT la.id) as current_applications
          FROM "programmeWindows" pw
          LEFT JOIN "programmes" p ON pw."programmeId" = p.id
          LEFT JOIN "learnerApplications" la ON pw.id = la."programmeWindowId"
          WHERE pw."userId" = :employerId
            AND pw."closeDate" > NOW()
            AND pw."closeDate" <= NOW() + INTERVAL '7 days'
          GROUP BY pw.id, pw."programmeWindowName", p.title, pw."closeDate"
          ORDER BY pw."closeDate" ASC
          `,
            {
              replacements: { employerId },
              type: sequelize.QueryTypes.SELECT
            }
          )
          .catch(() => []),

        // Hiring pipeline by status
        sequelize
          .query(
            `
          SELECT 
            la."applicationStatus",
            COUNT(*) as count,
            ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM "learnerApplications" la2 
              INNER JOIN "programmeWindows" pw2 ON la2."programmeWindowId" = pw2.id 
              WHERE pw2."userId" = :employerId), 2) as percentage
          FROM "learnerApplications" la
          INNER JOIN "programmeWindows" pw ON la."programmeWindowId" = pw.id
          WHERE pw."userId" = :employerId
          GROUP BY la."applicationStatus"
          ORDER BY count DESC
          `,
            {
              replacements: { employerId },
              type: sequelize.QueryTypes.SELECT
            }
          )
          .catch(() => []),

        // Top 5 performing programme windows by applications
        sequelize
          .query(
            `
          SELECT 
            pw.id,
            pw."programmeWindowName",
            p.title as programme_name,
            COUNT(DISTINCT la.id) as application_count,
            COUNT(DISTINCT CASE WHEN la."applicationStatus" = 'shortlisted' THEN la.id END) as shortlisted_count
          FROM "programmeWindows" pw
          INNER JOIN "programmes" p ON pw."programmeId" = p.id
          LEFT JOIN "learnerApplications" la ON pw.id = la."programmeWindowId"
          WHERE pw."userId" = :employerId
          GROUP BY pw.id, pw."programmeWindowName", p.title
          ORDER BY application_count DESC
          LIMIT 5
          `,
            {
              replacements: { employerId },
              type: sequelize.QueryTypes.SELECT
            }
          )
          .catch(() => []),

        // Engagement metrics - applications per province
        sequelize
          .query(
            `
          SELECT 
            CASE 
              WHEN UPPER(TRIM(a.province)) IN ('EASTERN CAPE', 'EC', 'E CAPE', 'EASTERNCAPE') THEN 'Eastern Cape'
              WHEN UPPER(TRIM(a.province)) IN ('FREE STATE', 'FS', 'FREESTATE') THEN 'Free State'
              WHEN UPPER(TRIM(a.province)) IN ('GAUTENG', 'GP', 'GAU', 'GTG') THEN 'Gauteng'
              WHEN UPPER(TRIM(a.province)) IN ('KWAZULU-NATAL', 'KWAZULU NATAL', 'KZN', 'KWA-ZULU NATAL') THEN 'KwaZulu-Natal'
              WHEN UPPER(TRIM(a.province)) IN ('LIMPOPO', 'LP', 'LIM') THEN 'Limpopo'
              WHEN UPPER(TRIM(a.province)) IN ('MPUMALANGA', 'MP', 'MPU') THEN 'Mpumalanga'
              WHEN UPPER(TRIM(a.province)) IN ('NORTHERN CAPE', 'NC', 'N CAPE', 'NORTHERNCAPE') THEN 'Northern Cape'
              WHEN UPPER(TRIM(a.province)) IN ('NORTH WEST', 'NORTHWEST', 'NW', 'N WEST') THEN 'North West'
              WHEN UPPER(TRIM(a.province)) IN ('WESTERN CAPE', 'WC', 'W CAPE', 'WESTERNCAPE') THEN 'Western Cape'
              ELSE 'Other'
            END as province,
            COUNT(DISTINCT la.id) as application_count
          FROM "learnerApplications" la
          INNER JOIN "programmeWindows" pw ON la."programmeWindowId" = pw.id
          INNER JOIN users u ON la."learnerId" = u.id
          LEFT JOIN addresses a ON u.id = a."userId"
          WHERE pw."userId" = :employerId
            AND a.province IS NOT NULL
          GROUP BY province
          ORDER BY application_count DESC
          `,
            {
              replacements: { employerId },
              type: sequelize.QueryTypes.SELECT
            }
          )
          .catch(() => [])
      ]);

      // Format programme window statistics
      const windowStats = programmeWindows.reduce(
        (acc, stat) => {
          acc[stat.status] = parseInt(stat.count);
          acc.total += parseInt(stat.count);
          return acc;
        },
        { total: 0 }
      );

      // Format application statistics
      const applicationStatsFormatted = applicationStats.reduce(
        (acc, stat) => {
          acc[stat.applicationStatus] = parseInt(stat.count);
          acc.total += parseInt(stat.count);
          return acc;
        },
        { total: 0 }
      );

      // Build response
      const dashboardData = {
        profile: {
          companyName: employerInfo?.companyName || "N/A",
          status: employerInfo?.status || "unknown",
          isActive: employerInfo?.User?.isActive || false
        },
        overview: {
          totalWindows: windowStats.total,
          totalApplications: applicationStatsFormatted.total,
          unreadNotifications: unreadNotifications || 0
        },
        programmeWindows: windowStats,
        applicationsByStatus: applicationStatsFormatted,

        // Application trends (8 weeks)
        applicationTrends: (applicationTrends || []).map((trend) => ({
          week: trend.week,
          applicationCount: parseInt(trend.application_count)
        })),

        // Learner demographics by race
        learnerDemographics: (learnerDemographics || []).map((demo) => ({
          race: demo.race || "Not Specified",
          learnerCount: parseInt(demo.learner_count)
        })),

        // Programme window performance metrics
        windowPerformance: (windowPerformance || []).map((window) => ({
          id: window.id,
          programmeWindow: window.programmeWindowName,
          programme: window.programme_name,
          positionsAvailable: parseInt(window.positions_available || 0),
          totalApplications: parseInt(window.total_applications),
          shortlistedCount: parseInt(window.shortlisted_count),
          rejectedCount: parseInt(window.rejected_count),
          fillRate: parseFloat(window.fill_rate || 0),
          openDate: window.openDate,
          closeDate: window.closeDate
        })),

        // Expiring windows (closing within 7 days)
        expiringWindows: (expiringWindows || []).map((window) => ({
          id: window.id,
          programmeWindow: window.programmeWindowName,
          programme: window.programme_name,
          closeDate: window.closeDate,
          currentApplications: parseInt(window.current_applications)
        })),

        // Hiring pipeline by application status
        hiringPipeline: (hiringPipeline || []).map((stage) => ({
          status: stage.applicationStatus,
          count: parseInt(stage.count),
          percentage: parseFloat(stage.percentage)
        })),

        // Top 5 performing programme windows
        topPerformingWindows: (topPerformingWindows || []).map((window) => ({
          id: window.id,
          programmeWindow: window.programmeWindowName,
          programme: window.programme_name,
          applicationCount: parseInt(window.application_count),
          shortlistedCount: parseInt(window.shortlisted_count)
        })),

        // Engagement by province
        engagementByProvince: (engagementMetrics || []).map((metric) => ({
          province: metric.province,
          applicationCount: parseInt(metric.application_count)
        })),

        recentApplications: (recentApplications || []).map((app) => ({
          id: app.id,
          learner: `${app.firstName || "Unknown"} ${app.lastName || ""}`,
          email: app.email || "N/A",
          programme: app.programme_title || "N/A",
          programmeWindow: app.programmeWindowName || "N/A",
          status: app.applicationStatus,
          date: app.dateCreated
        }))
      };

      return res
        .status(200)
        .json(
          ApiResp(
            "Employer dashboard data fetched successfully",
            "data",
            dashboardData
          )
        );
    } catch (error) {
      console.error("Employer Dashboard Error:", error);
      next(new ApiError("Failed to fetch employer dashboard data", 500));
    }
  },

  /**
   * Get Student Dashboard Statistics
   * Fetches student-specific metrics
   */
  getStudentDashboard: async (req, res, next) => {
    try {
      const studentId = req.user.id;

      // Execute all queries in parallel
      const [
        studentInfo,
        applicationStats,
        myApplications,
        availableWindows,
        enrolledProgrammes,
        unreadNotifications
      ] = await Promise.all([
        // Student Information
        StudentInformation.findOne({
          where: { userId: studentId },
          include: [
            {
              model: User,
              attributes: ["firstName", "lastName", "email", "profileProgress"]
            }
          ]
        }),

        // Application statistics
        LearnerApplication.findAll({
          where: { learnerId: studentId },
          attributes: ["applicationStatus", [fn("COUNT", col("id")), "count"]],
          group: ["applicationStatus"],
          raw: true
        }),

        // My recent applications (last 10)
        LearnerApplication.findAll({
          where: { learnerId: studentId },
          limit: 10,
          order: [["dateCreated", "DESC"]],
          include: [
            {
              model: ProgrammeWindow,
              attributes: ["programmeWindowName", "openDate", "closeDate"],
              include: [
                {
                  model: Programme,
                  attributes: ["title", "description"]
                }
              ]
            }
          ]
        }),

        // Available programme windows (not applied yet)
        sequelize.query(
          `
          SELECT 
            pw.id,
            pw."programmeWindowName",
            pw."openDate",
            pw."closeDate",
            p.title as programme_title,
            p.description as programme_description
          FROM "programmeWindows" pw
          INNER JOIN "programmes" p ON pw."programmeId" = p.id
          WHERE pw.status = 'active'
            AND pw."openDate" <= NOW()
            AND pw."closeDate" >= NOW()
            AND NOT EXISTS (
              SELECT 1 FROM "learnerApplications" la
              WHERE la."programmeWindowId" = pw.id 
                AND la."learnerId" = :studentId
            )
          ORDER BY pw."closeDate" ASC
          LIMIT 5
          `,
          {
            replacements: { studentId },
            type: sequelize.QueryTypes.SELECT
          }
        ),

        // Enrolled programmes
        LearnerProgramme.count({
          where: {
            userId: studentId,
            completed: false
          }
        }),

        // Unread notifications
        Notification.count({
          where: {
            recipientId: studentId,
            isRead: false
          }
        })
      ]);

      // Format application statistics
      const applicationStatsFormatted = applicationStats.reduce(
        (acc, stat) => {
          acc[stat.applicationStatus] = parseInt(stat.count);
          acc.total += parseInt(stat.count);
          return acc;
        },
        { total: 0 }
      );

      // Build response
      const dashboardData = {
        profile: {
          name: `${studentInfo?.User?.firstName} ${studentInfo?.User?.lastName}`,
          email: studentInfo?.User?.email,
          profileProgress: studentInfo?.User?.profileProgress || 0,
          completed: studentInfo?.completed || false
        },
        overview: {
          totalApplications: applicationStatsFormatted.total,
          enrolledProgrammes,
          availableOpportunities: availableWindows.length,
          unreadNotifications
        },
        applications: applicationStatsFormatted,
        myApplications: myApplications.map((app) => ({
          id: app.id,
          programme: app.ProgrammeWindow.Programme.title,
          programmeWindow: app.ProgrammeWindow.programmeWindowName,
          status: app.applicationStatus,
          submittedDate: app.dateCreated,
          windowCloseDate: app.ProgrammeWindow.closeDate
        })),
        availableOpportunities: availableWindows.map((window) => ({
          id: window.id,
          programmeWindow: window.programmeWindowName,
          programme: window.programme_title,
          description: window.programme_description,
          openDate: window.openDate,
          closeDate: window.closeDate
        }))
      };

      return res
        .status(200)
        .json(
          ApiResp(
            "Student dashboard data fetched successfully",
            "data",
            dashboardData
          )
        );
    } catch (error) {
      console.error("Student Dashboard Error:", error);
      next(new ApiError("Failed to fetch student dashboard data", 500));
    }
  },

  /**
   * Get Quick Statistics (lightweight endpoint for real-time updates)
   * Optimized for frequent polling
   */
  getQuickStats: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const userType = req.user.userType;

      let stats = {};

      if (userType === "admin") {
        const [pendingApprovals, todayApplications, unreadNotifications] =
          await Promise.all([
            Promise.all([
              EmployerApproval.count({
                where: { approvalStatus: "pending" }
              }),
              ProgrammeWindowApproval.count({
                where: { approvalStatus: "pending" }
              })
            ]),
            LearnerApplication.count({
              where: {
                dateCreated: {
                  [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
                }
              }
            }),
            Notification.count({
              where: { recipientId: userId, isRead: false }
            })
          ]);

        stats = {
          pendingApprovals: pendingApprovals[0] + pendingApprovals[1],
          todayApplications,
          unreadNotifications
        };
      } else if (userType === "employer") {
        const [newApplications, unreadNotifications] = await Promise.all([
          sequelize.query(
            `
            SELECT COUNT(*) as count
            FROM "learnerApplications" la
            INNER JOIN "programmeWindows" pw ON la."programmeWindowId" = pw.id
            WHERE pw."userId" = :userId
              AND la."dateCreated" >= NOW() - INTERVAL '24 hours'
            `,
            {
              replacements: { userId },
              type: sequelize.QueryTypes.SELECT
            }
          ),
          Notification.count({
            where: { recipientId: userId, isRead: false }
          })
        ]);

        stats = {
          newApplications: parseInt(newApplications[0].count),
          unreadNotifications
        };
      } else if (userType === "student") {
        const [applicationUpdates, availableWindows, unreadNotifications] =
          await Promise.all([
            LearnerApplication.count({
              where: {
                learnerId: userId,
                dateUpdated: {
                  [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
                }
              }
            }),
            ProgrammeWindow.count({
              where: {
                status: "active",
                openDate: { [Op.lte]: new Date() },
                closeDate: { [Op.gte]: new Date() }
              }
            }),
            Notification.count({
              where: { recipientId: userId, isRead: false }
            })
          ]);

        stats = {
          applicationUpdates,
          availableWindows,
          unreadNotifications
        };
      }

      return res
        .status(200)
        .json(ApiResp("Quick stats fetched successfully", "data", stats));
    } catch (error) {
      console.error("Quick Stats Error:", error);
      next(new ApiError("Failed to fetch quick stats", 500));
    }
  },

  /**
   * Fix profile progress for existing users
   * Recalculates progress based on completion criteria
   * @route POST /api/v1/dashboard/fix-profile-progress
   */
  fixUserProfileProgress: async (req, res, next) => {
    try {
      const result = await fixProfileProgress();

      return res
        .status(200)
        .json(ApiResp("Profile progress fix completed", "result", result));
    } catch (error) {
      console.error("Fix Profile Progress Error:", error);
      next(new ApiError("Failed to fix profile progress", 500));
    }
  },

  /**
   * Get overall report statistics for the application
   * Includes total counts for all major entities and approved windows
   * @route GET /api/v1/dashboard/report-stats
   */
  getReportStats: async (req, res, next) => {
    try {
      const [
        totalProgrammes,
        totalProgrammeWindows,
        totalUsers,
        totalAdmins,
        totalEmployers,
        totalLearners,
        totalApplications,
        approvedProgrammeWindows
      ] = await Promise.all([
        Programme.count(),
        ProgrammeWindow.count(),
        User.count(),
        User.count({ where: { userType: "admin" } }),
        User.count({ where: { userType: "employer" } }),
        User.count({ where: { userType: "student" } }),
        LearnerApplication.count(),
        ProgrammeWindowApproval.count({
          where: { approvalStatus: "approved" },
          distinct: true,
          col: "programmeWindowId"
        })
      ]);

      return res.status(200).json(
        ApiResp("Report statistics fetched successfully", "stats", {
          totalProgrammes,
          totalProgrammeWindows,
          totalUsers,
          totalAdmins,
          totalEmployers,
          totalLearners,
          totalApplications,
          approvedProgrammeWindows
        })
      );
    } catch (error) {
      console.error("Report Stats Error:", error);
      next(new ApiError("Failed to fetch report statistics", 500));
    }
  },

  /**
   * Get detailed analytics including applications per window, learner demographics, and programme interests
   * @route GET /api/v1/dashboard/analytics
   */
  getDetailedAnalytics: async (req, res, next) => {
    try {
      const [
        applicationsPerWindow,
        learnersByRace,
        learnersByProvince,
        programmeInterests
      ] = await Promise.all([
        // Applications per programme window
        sequelize.query(
          `SELECT 
            pw.id,
            pw."programmeWindowName",
            COUNT(la.id) as "totalApplications"
          FROM "programmeWindows" pw
          LEFT JOIN "learnerApplications" la ON pw.id = la."programmeWindowId"
          GROUP BY pw.id, pw."programmeWindowName"
          ORDER BY "totalApplications" DESC`,
          { type: sequelize.QueryTypes.SELECT, raw: true }
        ),

        // Learners by race
        sequelize.query(
          `SELECT 
            si."race",
            COUNT(u.id) as count
          FROM "users" u
          LEFT JOIN "studentInformations" si ON u.id = si."userId"
          WHERE u."userType" = 'student'
          GROUP BY si."race"
          ORDER BY count DESC`,
          { type: sequelize.QueryTypes.SELECT, raw: true }
        ),

        // Learners by province
        sequelize.query(
          `WITH normalized_provinces AS (
            SELECT 
              u.id as user_id,
              CASE 
                -- Eastern Cape (EC)
                WHEN UPPER(TRIM(a.province)) IN ('EASTERN CAPE', 'EC', 'E CAPE', 'EASTERNCAPE') 
                  THEN 'Eastern Cape'
                -- Free State (FS)
                WHEN UPPER(TRIM(a.province)) IN ('FREE STATE', 'FS', 'FREESTATE') 
                  THEN 'Free State'
                -- Gauteng (GP)
                WHEN UPPER(TRIM(a.province)) IN ('GAUTENG', 'GP', 'GAU', 'GTG') 
                  THEN 'Gauteng'
                -- KwaZulu-Natal (KZN)
                WHEN UPPER(TRIM(a.province)) IN ('KWAZULU-NATAL', 'KWAZULU NATAL', 'KZN', 'KWA-ZULU NATAL', 'KZNNATAL') 
                  THEN 'KwaZulu-Natal'
                -- Limpopo (LP)
                WHEN UPPER(TRIM(a.province)) IN ('LIMPOPO', 'LP', 'LIM') 
                  THEN 'Limpopo'
                -- Mpumalanga (MP)
                WHEN UPPER(TRIM(a.province)) IN ('MPUMALANGA', 'MP', 'MPU') 
                  THEN 'Mpumalanga'
                -- Northern Cape (NC)
                WHEN UPPER(TRIM(a.province)) IN ('NORTHERN CAPE', 'NC', 'N CAPE', 'NORTHERNCAPE') 
                  THEN 'Northern Cape'
                -- North West (NW)
                WHEN UPPER(TRIM(a.province)) IN ('NORTH WEST', 'NORTHWEST', 'NW', 'N WEST') 
                  THEN 'North West'
                -- Western Cape (WC)
                WHEN UPPER(TRIM(a.province)) IN ('WESTERN CAPE', 'WC', 'W CAPE', 'WESTERNCAPE') 
                  THEN 'Western Cape'
                ELSE 'Other'
              END as normalized_province
            FROM "users" u
            LEFT JOIN "addresses" a ON u.id = a."userId"
            WHERE u."userType" = 'student'
              AND a.province IS NOT NULL
              AND TRIM(a.province) != ''
          )
          SELECT 
            normalized_province as province,
            COUNT(DISTINCT user_id) as count
          FROM normalized_provinces
          GROUP BY normalized_province
          ORDER BY count DESC`,
          { type: sequelize.QueryTypes.SELECT, raw: true }
        ),

        // Programme interests (total per programme)
        sequelize.query(
          `SELECT 
            p.id,
            p."title",
            COUNT(lp.id) as "totalInterests"
          FROM "programmes" p
          LEFT JOIN "learnerProgrammes" lp ON p.id = lp."programmeId"
          GROUP BY p.id, p."title"
          ORDER BY "totalInterests" DESC`,
          { type: sequelize.QueryTypes.SELECT, raw: true }
        )
      ]);

      return res.status(200).json(
        ApiResp("Detailed analytics fetched successfully", "analytics", {
          applicationsPerWindow,
          learnersByRace,
          learnersByProvince,
          programmeInterests
        })
      );
    } catch (error) {
      console.error("Detailed Analytics Error:", error);
      next(new ApiError("Failed to fetch detailed analytics", 500));
    }
  },

  /**
   * Get list of all programmes with pagination
   * @route GET /api/v1/dashboard/programmes
   */
  getAllProgrammesList: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = 10;
      const offset = (page - 1) * limit;

      const { count, rows } = await Programme.findAndCountAll({
        attributes: ["id", "title", "description", "duration", "status"],
        limit,
        offset,
        order: [["title", "ASC"]],
        distinct: true
      });

      const totalPages = Math.ceil(count / limit);

      return res.status(200).json(
        ApiResp("All programmes fetched successfully", "programmes", {
          programmes: rows,
          pagination: { total: count, page, totalPages, perPage: limit }
        })
      );
    } catch (error) {
      console.error("Get Programmes List Error:", error);
      next(new ApiError("Failed to fetch programmes list", 500));
    }
  },

  /**
   * Get list of all programme windows with basic details and pagination
   * @route GET /api/v1/dashboard/programme-windows
   */
  getAllProgrammeWindowsList: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = 10;
      const offset = (page - 1) * limit;

      const { count, rows } = await ProgrammeWindow.findAndCountAll({
        attributes: [
          "id",
          "programmeWindowName",
          "description",
          "openDate",
          "closeDate",
          "status"
        ],
        include: [
          {
            model: Programme,
            as: "programme",
            attributes: ["id", "title"],
            required: false
          }
        ],
        limit,
        offset,
        order: [["openDate", "DESC"]],
        distinct: true
      });

      const totalPages = Math.ceil(count / limit);

      return res.status(200).json(
        ApiResp(
          "All programme windows fetched successfully",
          "programmeWindows",
          {
            programmeWindows: rows,
            pagination: { total: count, page, totalPages, perPage: limit }
          }
        )
      );
    } catch (error) {
      console.error("Get Programme Windows List Error:", error);
      next(new ApiError("Failed to fetch programme windows list", 500));
    }
  },

  /**
   * Get Audit Logs for Admin Dashboard
   * Fetches audit trail with filtering and pagination
   * @route GET /api/v1/dashboard/audit-logs
   */
  getAuditLogs: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 50;
      const offset = (page - 1) * limit;

      // Filter parameters
      const {
        userId,
        eventType,
        eventStatus,
        startDate,
        endDate,
        ipAddress,
        search
      } = req.query;

      // Build where clause
      const where = {};

      if (userId) where.userId = userId;
      if (eventType) where.eventType = eventType;
      if (eventStatus) where.eventStatus = eventStatus;
      if (ipAddress) where.ipAddress = ipAddress;

      // Date range filter
      if (startDate || endDate) {
        where.eventAt = {};
        if (startDate) where.eventAt[Op.gte] = new Date(startDate);
        if (endDate) where.eventAt[Op.lte] = new Date(endDate);
      }

      // Search filter: check all text fields except date fields
      if (search) {
        const pattern = `%${search}%`;
        where[Op.or] = [
          { eventMessage: { [Op.iLike]: pattern } },
          { eventType: { [Op.iLike]: pattern } },
          { userAgent: { [Op.iLike]: pattern } },
          { eventStatus: { [Op.iLike]: pattern } },
          { browser: { [Op.iLike]: pattern } },
          { browserVersion: { [Op.iLike]: pattern } },
          { platform: { [Op.iLike]: pattern } },
          { os: { [Op.iLike]: pattern } },
          { osVersion: { [Op.iLike]: pattern } },
          { ipAddress: { [Op.iLike]: pattern } },
          { deviceType: { [Op.iLike]: pattern } },
          { deviceVendor: { [Op.iLike]: pattern } },
          { deviceModel: { [Op.iLike]: pattern } },
          { appVersion: { [Op.iLike]: pattern } },
          { deviceId: { [Op.iLike]: pattern } },
          { timezone: { [Op.iLike]: pattern } },
          { status: { [Op.iLike]: pattern } },
          // metadata (JSONB) cast to text for free-text search
          sequelize.literal(
            `metadata::text ILIKE '${pattern.replace("'", "''")}'`
          )
        ];
      }

      // Fetch audit logs with user information
      const { count, rows } = await AuditLog.findAndCountAll({
        where,
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "firstName", "lastName", "email", "userType"],
            required: false
          }
        ],
        order: [["eventAt", "DESC"]],
        limit,
        offset,
        distinct: true
      });

      const totalPages = Math.ceil(count / limit);

      // Get event type summary for filtering
      const eventTypeSummary = await AuditLog.findAll({
        attributes: ["eventType", [fn("COUNT", col("id")), "count"]],
        group: ["eventType"],
        order: [[fn("COUNT", col("id")), "DESC"]],
        raw: true
      });

      return res.status(200).json(
        ApiResp("Audit logs fetched successfully", "data", {
          auditLogs: rows,
          pagination: { total: count, page, totalPages, perPage: limit },
          eventTypeSummary
        })
      );
    } catch (error) {
      console.error("Get Audit Logs Error:", error);
      next(new ApiError("Failed to fetch audit logs", 500));
    }
  },

  /**
   * Export Audit Logs
   * Same filters as `getAuditLogs` but returns a CSV file
   * @route GET /api/v1/dashboard/export-audit-logs
   */
  exportAuditLogs: async (req, res, next) => {
    try {
      // Filter parameters
      const {
        userId,
        eventType,
        eventStatus,
        startDate,
        endDate,
        ipAddress,
        search
      } = req.query;

      // Build where clause (same logic as getAuditLogs)
      const where = {};
      if (userId) where.userId = userId;
      if (eventType) where.eventType = eventType;
      if (eventStatus) where.eventStatus = eventStatus;
      if (ipAddress) where.ipAddress = ipAddress;

      if (startDate || endDate) {
        where.eventAt = {};
        if (startDate) where.eventAt[Op.gte] = new Date(startDate);
        if (endDate) where.eventAt[Op.lte] = new Date(endDate);
      }

      if (search) {
        const pattern = `%${search}%`;
        where[Op.or] = [
          { eventMessage: { [Op.iLike]: pattern } },
          { eventType: { [Op.iLike]: pattern } },
          { userAgent: { [Op.iLike]: pattern } },
          { eventStatus: { [Op.iLike]: pattern } },
          { browser: { [Op.iLike]: pattern } },
          { browserVersion: { [Op.iLike]: pattern } },
          { platform: { [Op.iLike]: pattern } },
          { os: { [Op.iLike]: pattern } },
          { osVersion: { [Op.iLike]: pattern } },
          { ipAddress: { [Op.iLike]: pattern } },
          { deviceType: { [Op.iLike]: pattern } },
          { deviceVendor: { [Op.iLike]: pattern } },
          { deviceModel: { [Op.iLike]: pattern } },
          { appVersion: { [Op.iLike]: pattern } },
          { deviceId: { [Op.iLike]: pattern } },
          { timezone: { [Op.iLike]: pattern } },
          { status: { [Op.iLike]: pattern } },
          sequelize.literal(
            `metadata::text ILIKE '${pattern.replace("'", "''")}'`
          )
        ];
      }

      // Fetch matching logs (no pagination - exporting full set)
      const logs = await AuditLog.findAll({
        where,
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "firstName", "lastName", "email", "userType"],
            required: false
          }
        ],
        order: [["eventAt", "DESC"]]
      });

      // Prepare JSON payload for frontend export (match other export endpoints)
      const exported = logs.map((log) => {
        const j = typeof log.toJSON === "function" ? log.toJSON() : log;
        return {
          id: j.id,
          userId: j.userId,
          userEmail: j.user?.email || null,
          userFirstName: j.user?.firstName || null,
          userLastName: j.user?.lastName || null,
          eventType: j.eventType,
          eventStatus: j.eventStatus,
          eventMessage: j.eventMessage,
          ipAddress: j.ipAddress,
          userAgent: j.userAgent,
          deviceType: j.deviceType,
          deviceVendor: j.deviceVendor,
          deviceModel: j.deviceModel,
          os: j.os,
          osVersion: j.osVersion,
          browser: j.browser,
          browserVersion: j.browserVersion,
          platform: j.platform,
          appVersion: j.appVersion,
          deviceId: j.deviceId,
          timezone: j.timezone,
          metadata: j.metadata,
          eventAt: j.eventAt,
          status: j.status,
          dateCreated: j.dateCreated,
          dateUpdated: j.dateUpdated
        };
      });

      // Record audit event that an export occurred
      try {
        await logAuditEvent({
          userId: req.user?.id || null,
          eventType: "export_audit_logs",
          eventStatus: "success",
          eventMessage: `Exported ${exported.length} audit log records`,
          req,
          metadata: {
            filters: {
              userId,
              eventType,
              eventStatus,
              startDate,
              endDate,
              ipAddress,
              search
            },
            exportedCount: exported.length
          }
        });
      } catch (e) {
        // non-fatal: continue returning data even if audit write fails
        console.error("Failed to write export audit log:", e);
      }

      return res.status(200).json(
        ApiResp("Audit logs exported successfully", "auditLogs", {
          auditLogs: exported,
          total: exported.length
        })
      );
    } catch (error) {
      console.error("Export Audit Logs Error:", error);
      next(new ApiError("Failed to export audit logs", 500));
    }
  }
};

module.exports = DashboardController;

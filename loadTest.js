import http from "k6/http";
import { check, group, sleep } from "k6";

// Configuration
const BASE_URL = "https://learner-portal-api-test.fasset.org.za"; // API server port
const API_BASE = `${BASE_URL}/api/v1`;

// Test credentials (create these users before running test)
const testUsers = {
  students: [
    { email: "kamzen1994@gmail.com", password: "@Password123" },
    // { email: "201703179@swave.smu.ac.za", password: "@Password123" }
  ],
  employers: [
    { email: "themba.makamu@fasset.org.za", password: "@Password123" },
    { email: "lourensbotha86@gmail.com", password: "@Password123" }
  ],
  admins: [{ email: "devsupport@fasset.org.za", password: "@Password123" }]
};

// Load test stages - ramp from 0 to 1000 users
export const options = {
  stages: [
    { duration: "1m", target: 100, name: "Warm up" }, // Ramp up to 100 users
    { duration: "3m", target: 500, name: "Ramp up" }, // Ramp up to 500 users
    { duration: "5m", target: 1000, name: "Sustained" }, // Ramp up to 1000 users
    { duration: "3m", target: 1000, name: "Hold" }, // Stay at 1000 for 3 minutes
    { duration: "2m", target: 0, name: "Ramp down" } // Ramp down to 0
  ],

  // Define thresholds for pass/fail
  thresholds: {
    http_req_duration: ["p(95)<500", "p(99)<1000", "p(99.9)<2000"],
    http_req_failed: ["rate<0.1"], // Error rate < 10%
    group_duration: ["p(95)<1000"]
  },

  // VU allocation
  vus: 10,
  batchPerHost: 6,
  batchSize: 20
};

// Helper function to get random user
function getRandomUser(userType) {
  const users = testUsers[userType];
  return users[Math.floor(Math.random() * users.length)];
}

// Authentication test
export function setup() {
  console.log("Setup: Pre-test initialization - API is ready");
}

// Main test function
export default function () {
  const userType = Math.random() > 0.5 ? "students" : "employers";
  const user = getRandomUser(userType);

  // Declare variables at function scope to persist across groups
  let token = null;
  let currentUserId = "";
  let currentUserType = "";
  let firstWindowId = "";

  // Group 1: Login
  group("Authentication", function () {
    let loginRes = http.post(
      `${API_BASE}/auth/login`,
      JSON.stringify({
        email: user.email,
        password: user.password
      }),
      {
        headers: { "Content-Type": "application/json" }
      }
    );

    check(loginRes, {
      "Login successful": (r) => r.status === 200,
      "Has token": (r) => r.body && r.body.includes("token"),
      "Response time < 500ms": (r) => r.timings.duration < 500
    });

    if (loginRes.status === 200) {
      try {
        const responseBody = JSON.parse(loginRes.body);
        token = responseBody.user && responseBody.user.token;

        if (!token) {
          console.error(
            "Token not found in response:",
            JSON.stringify(responseBody).substring(0, 200)
          );
        }
      } catch (e) {
        console.error(
          "Failed to parse login response:",
          loginRes.body.substring(0, 200),
          "Error:",
          e
        );
      }
    } else {
      console.error(
        "Login failed with status:",
        loginRes.status,
        "Response:",
        loginRes.body.substring(0, 200)
      );
    }
  });

  if (!token) {
    console.error("No token obtained, skipping remaining tests");
    return;
  }

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  sleep(1);

  // Group 2: Get User Profile
  group("User Profile", function () {
    let profileRes = http.get(`${API_BASE}/auth/isUserLoggedIn`, {
      headers: authHeaders
    });

    check(profileRes, {
      "Get profile successful": (r) => r.status === 200,
      "Has user data": (r) => r.body && r.body.includes("firstName"),
      "Response time < 300ms": (r) => r.timings.duration < 300
    });

    // Extract user details for downstream routing
    if (profileRes.status === 200) {
      try {
        const pr = JSON.parse(profileRes.body);
        currentUserId = pr?.user?.id || "";
        currentUserType = pr?.user?.userType || "";
      } catch (e) {
        console.error("Failed to parse profile response:", e);
      }
    }
  });

  sleep(1);

  // Group 3: Browse Programme Windows
  group("Programme Windows", function () {
    // Use parsed userType from profile, fallback to guessed type
    const uType = currentUserType || (userType === "students" ? "student" : "employer");

    if (uType === "student") {
      // Students: only open windows
      let openWindowsRes = http.get(
        `${API_BASE}/programme-window/open?page=1&limit=10`,
        { headers: authHeaders }
      );
      check(openWindowsRes, {
        "Get open windows successful": (r) => r.status === 200,
        "Response time < 1000ms": (r) => r.timings.duration < 1000
      });
    } else if (uType === "employer" && currentUserId) {
      // Employers: their own windows
      let empWindowsRes = http.get(
        `${API_BASE}/programme-window/employer/${currentUserId}?page=1&limit=10`,
        { headers: authHeaders }
      );
      check(empWindowsRes, {
        "Get programme windows successful": (r) => r.status === 200,
        "Has pagination": (r) => r.body.includes("pagination"),
        "Response time < 1000ms": (r) => r.timings.duration < 1000
      });
      // Extract first window id for applications group
      if (empWindowsRes.status === 200) {
        try {
          const body = JSON.parse(empWindowsRes.body);
          const list = body?.programmeWindows?.programmeWindows || [];
          firstWindowId = list.length > 0 ? (list[0].id || "") : "";
        } catch (e) {
          console.error("Failed to parse windows response:", e);
        }
      }
    }
  });

  sleep(1);

  // Group 4: Dashboard (employer only)
  group("Dashboard", function () {
    const uType = currentUserType || (userType === "students" ? "student" : "employer");
    
    // Only test employer dashboard (student dashboard not available)
    if (uType === "employer") {
      let dashboardRes = http.get(`${API_BASE}/dashboard/employer`, {
        headers: authHeaders
      });

      check(dashboardRes, {
        "Dashboard load successful": (r) => r.status === 200,
        "Has overview data": (r) =>
          r.body.includes("overview") || r.body.includes("profile"),
        "Response time < 2000ms": (r) => r.timings.duration < 2000
      });
    }
  });

  sleep(2);

  // Group 5: Search/Filter (only for employers)
  const uType = currentUserType || (userType === "employers" ? "employer" : "student");
  if (uType === "employer") {
    group("Search & Filter", function () {
      if (currentUserId) {
        let searchRes = http.get(
          `${API_BASE}/programme-window/employer/${currentUserId}?page=1&limit=10&search=python`,
          { headers: authHeaders }
        );

        check(searchRes, {
          "Search successful": (r) => r.status === 200,
          "Response time < 1500ms": (r) => r.timings.duration < 1500
        });
      }
    });

    sleep(1);

    // Get applications
    group("Applications", function () {
      if (firstWindowId) {
        let appsRes = http.get(
          `${API_BASE}/programme-window/${firstWindowId}/applications?page=1&limit=20`,
          { headers: authHeaders }
        );

        check(appsRes, {
          "Get applications successful": (r) =>
            r.status === 200 || r.status === 404,
          "Response time < 2000ms": (r) => r.timings.duration < 2000
        });
      }
    });
  }

  sleep(1);
}

// Teardown function
export function teardown() {
  console.log("Teardown: Load test completed");
}

// Custom metrics summary
export function handleSummary(data) {
  return {
    stdout: textSummary(data, { indent: " ", enableColors: true }),
    "loadtest-results.json": JSON.stringify(data)
  };
}

// Text summary helper
function textSummary(data, options) {
  let summary = "\n\n========== LOAD TEST SUMMARY ==========\n\n";

  // Duration
  if (data.metrics.vus && data.metrics.vus.value) {
    summary += `Peak VUs: ${Math.max(...data.metrics.vus.values)}\n`;
  }

  // Request stats
  const httpReqs = data.metrics.http_reqs;
  if (httpReqs) {
    summary += `Total Requests: ${httpReqs.value}\n`;
  }

  // Error rate
  const failedReqs = data.metrics.http_req_failed;
  if (failedReqs) {
    const failureRate = ((failedReqs.value / httpReqs.value) * 100).toFixed(2);
    summary += `Failed Requests: ${failedReqs.value} (${failureRate}%)\n`;
  }

  // Response times
  const duration = data.metrics.http_req_duration;
  if (duration) {
    summary += `\nResponse Time Stats:\n`;
    summary += `  Min: ${duration.values.min.toFixed(2)}ms\n`;
    summary += `  Max: ${duration.values.max.toFixed(2)}ms\n`;
    summary += `  Avg: ${duration.values.avg.toFixed(2)}ms\n`;
    summary += `  P95: ${duration.values["p(95)"].toFixed(2)}ms\n`;
    summary += `  P99: ${duration.values["p(99)"].toFixed(2)}ms\n`;
  }

  // Group stats
  if (data.groups) {
    summary += `\nGroups:\n`;
    Object.keys(data.groups).forEach((groupName) => {
      const groupData = data.groups[groupName];
      summary += `  ${groupName}: ${groupData.checks.length} checks\n`;
    });
  }

  summary += "\n========================================\n\n";
  return summary;
}

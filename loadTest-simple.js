import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = "https://learner-portal-api-test.fasset.org.za";
const API_BASE = `${BASE_URL}/api/v1`;

// Simple test credentials - CHANGE THESE TO YOUR ACTUAL TEST USERS
const testUser = {
  email: "devsupport@fasset.org.za",
  password: "@Password123"
};

export const options = {
  stages: [
    { duration: "10s", target: 10 }, // Ramp up to 10 users
    { duration: "30s", target: 50 }, // Ramp up to 50 users
    { duration: "1m", target: 100 }, // Ramp up to 100 users
    { duration: "10s", target: 0 } // Ramp down
  ],
  thresholds: {
    http_req_duration: ["p(95)<1000", "p(99)<2000"],
    http_req_failed: ["rate<0.1"]
  }
};

export default function () {
  // TEST 1: Login
  console.log(`Testing login for ${testUser.email}`);

  let loginRes = http.post(
    `${API_BASE}/auth/login`,
    JSON.stringify({
      email: testUser.email,
      password: testUser.password
    }),
    {
      headers: { "Content-Type": "application/json" }
    }
  );

  console.log(`Login response status: ${loginRes.status}`);

  check(loginRes, {
    "Login successful (200)": (r) => r.status === 200,
    "Has token in response": (r) => r.body.includes("token")
  });

  if (loginRes.status !== 200) {
    console.error("Login failed!");
    console.error("Status:", loginRes.status);
    console.error("Body:", loginRes.body.substring(0, 300));
    return;
  }

  let token;
  try {
    const response = JSON.parse(loginRes.body);
    token = response.user?.token;

    if (!token) {
      console.error("No token in response data");
      console.error("Response:", JSON.stringify(response).substring(0, 300));
      return;
    }
  } catch (e) {
    console.error("Failed to parse response:", e);
    return;
  }

  console.log("✓ Login successful, got token");
  sleep(1);

  // TEST 2: Get User Profile
  let profileRes = http.get(`${API_BASE}/auth/isUserLoggedIn`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  check(profileRes, {
    "Get profile successful (200)": (r) => r.status === 200,
    "Has user data": (r) =>
      r.body.includes("firstName") || r.body.includes("email")
  });

  console.log(`Profile response status: ${profileRes.status}`);
  sleep(1);
}

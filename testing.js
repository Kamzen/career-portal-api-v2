import http from "k6/http";
import { sleep } from "k6";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve("./config/config.env") });

const BASE_URL = "http://localhost:8000"; // API server port
const API_BASE = `${BASE_URL}/api/v1`;

const testUser = {
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD
};

export const options = {
  // Define the number of iterations for the test
  stages: [
    { duration: "1m", target: 100, name: "Warm up" }, // Ramp up to 100 users
    { duration: "3m", target: 500, name: "Ramp up" }, // Ramp up to 500 users
    { duration: "5m", target: 1000, name: "Sustained" }, // Ramp up to 1000 users
    { duration: "3m", target: 1000, name: "Hold" }, // Stay at 1000 for 3 minutes
    { duration: "2m", target: 0, name: "Ramp down" } // Ramp down to 0
  ]
};

export default function () {
  // Make a GET request to the specified endpoint
  // Login user
  const URL = `${API_BASE}/auth/login`;
  const payload = JSON.stringify({
    email: testUser.email,
    password: testUser.password
  });
  const res = http.post(URL, payload, {
    headers: { "Content-Type": "application/json" }
  });

  //   Check response
  if (res.status !== 200) {
    console.error("Login failed!");
    console.error("Status:", res.status);
    console.error("Body:", res.body.substring(0, 300));
    return;
  }
  sleep(1);
}

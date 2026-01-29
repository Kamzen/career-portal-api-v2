# Dashboard Endpoints Documentation

## Base URL

```
/api/v1/dashboard
```

## Authentication

All endpoints require authentication via JWT token in the `Authorization` header:

```
Authorization: Bearer <token>
```

---

## 1. Report Statistics

**Endpoint:** `GET /api/v1/dashboard/report-stats`

**Authorization:** Admin only

**Description:** Get overall application statistics including total counts for all major entities and approved windows.

**Query Parameters:** None

**Response:**

```json
{
  "success": true,
  "message": "Report statistics fetched successfully",
  "data": {
    "stats": {
      "totalProgrammes": 15,
      "totalProgrammeWindows": 42,
      "totalUsers": 523,
      "totalAdmins": 5,
      "totalEmployers": 28,
      "totalLearners": 490,
      "totalApplications": 1250,
      "approvedProgrammeWindows": 18
    }
  }
}
```

**Status Code:** 200 OK

---

## 2. Detailed Analytics

**Endpoint:** `GET /api/v1/dashboard/analytics`

**Authorization:** Admin only

**Description:** Get detailed analytics including applications per window, learner demographics, and programme interests.

**Query Parameters:** None

**Response:**

```json
{
  "success": true,
  "message": "Detailed analytics fetched successfully",
  "data": {
    "analytics": {
      "applicationsPerWindow": [
        {
          "id": "uuid-1",
          "programmeWindowName": "2025 Bursary for Unemployed",
          "totalApplications": 125
        },
        {
          "id": "uuid-2",
          "programmeWindowName": "2025 Bursary for Employed",
          "totalApplications": 98
        }
      ],
      "learnersByRace": [
        {
          "race": "Black",
          "count": 350
        },
        {
          "race": "Coloured",
          "count": 85
        },
        {
          "race": "White",
          "count": 42
        },
        {
          "race": "Indian",
          "count": 13
        },
        {
          "race": null,
          "count": 0
        }
      ],
      "learnersByProvince": [
        {
          "province": "Gauteng",
          "count": 245
        },
        {
          "province": "KwaZulu-Natal",
          "count": 128
        },
        {
          "province": "Western Cape",
          "count": 87
        },
        {
          "province": "Limpopo",
          "count": 30
        }
      ],
      "programmeInterests": [
        {
          "id": "prog-uuid-1",
          "title": "Software Development",
          "totalInterests": 156
        },
        {
          "id": "prog-uuid-2",
          "title": "Data Science",
          "totalInterests": 142
        },
        {
          "id": "prog-uuid-3",
          "title": "Project Management",
          "totalInterests": 95
        }
      ]
    }
  }
}
```

**Status Code:** 200 OK

---

## 3. Programmes List

**Endpoint:** `GET /api/v1/dashboard/programmes`

**Authorization:** Admin only

**Description:** Get paginated list of all programmes (5 per page).

**Query Parameters:**

- `page` (optional, default: 1) - Page number for pagination

**Example Request:**

```
GET /api/v1/dashboard/programmes?page=1
```

**Response:**

```json
{
  "success": true,
  "message": "All programmes fetched successfully",
  "data": {
    "programmes": [
      {
        "id": "prog-uuid-1",
        "title": "Software Development",
        "description": "Learn modern software development practices",
        "duration": "6 months",
        "status": "active"
      },
      {
        "id": "prog-uuid-2",
        "title": "Data Science",
        "description": "Introduction to data science and analytics",
        "duration": "4 months",
        "status": "active"
      },
      {
        "id": "prog-uuid-3",
        "title": "Project Management",
        "description": "Professional project management certification",
        "duration": "8 weeks",
        "status": "active"
      },
      {
        "id": "prog-uuid-4",
        "title": "Business Analysis",
        "description": "Business analysis fundamentals",
        "duration": "3 months",
        "status": "inactive"
      },
      {
        "id": "prog-uuid-5",
        "title": "Cloud Computing",
        "description": "AWS and cloud infrastructure basics",
        "duration": "5 months",
        "status": "active"
      }
    ],
    "pagination": {
      "total": 23,
      "page": 1,
      "totalPages": 5,
      "perPage": 5
    }
  }
}
```

**Status Code:** 200 OK

**Pagination Notes:**

- Total records: 23
- Page size: 5 records per page
- To get page 2: `?page=2`
- Total pages available: 5

---

## 4. Programme Windows List

**Endpoint:** `GET /api/v1/dashboard/programme-windows`

**Authorization:** Admin only

**Description:** Get paginated list of all programme windows with basic details (5 per page).

**Query Parameters:**

- `page` (optional, default: 1) - Page number for pagination

**Example Request:**

```
GET /api/v1/dashboard/programme-windows?page=1
```

**Response:**

```json
{
  "success": true,
  "message": "All programme windows fetched successfully",
  "data": {
    "programmeWindows": [
      {
        "id": "window-uuid-1",
        "programmeWindowName": "2025 Bursary for Employed Learners",
        "description": "Bursary programme for currently employed individuals",
        "openDate": "2025-01-15T00:00:00Z",
        "closeDate": "2025-03-15T23:59:59Z",
        "status": "active",
        "programme": {
          "id": "prog-uuid-1",
          "title": "Software Development"
        }
      },
      {
        "id": "window-uuid-2",
        "programmeWindowName": "2025 Bursary for Unemployed Learners",
        "description": "Bursary opportunity for job seekers",
        "openDate": "2025-01-10T00:00:00Z",
        "closeDate": "2025-02-28T23:59:59Z",
        "status": "active",
        "programme": {
          "id": "prog-uuid-2",
          "title": "Data Science"
        }
      },
      {
        "id": "window-uuid-3",
        "programmeWindowName": "Q1 2025 Training Window",
        "description": "First quarter training initiative",
        "openDate": "2025-01-20T00:00:00Z",
        "closeDate": "2025-04-30T23:59:59Z",
        "status": "active",
        "programme": {
          "id": "prog-uuid-3",
          "title": "Project Management"
        }
      },
      {
        "id": "window-uuid-4",
        "programmeWindowName": "Spring 2024 Programme",
        "description": "Previous cycle applications",
        "openDate": "2024-09-01T00:00:00Z",
        "closeDate": "2024-10-31T23:59:59Z",
        "status": "inactive",
        "programme": {
          "id": "prog-uuid-4",
          "title": "Business Analysis"
        }
      },
      {
        "id": "window-uuid-5",
        "programmeWindowName": "2025 Leadership Programme",
        "description": "Executive leadership training",
        "openDate": "2025-02-01T00:00:00Z",
        "closeDate": "2025-06-30T23:59:59Z",
        "status": "active",
        "programme": {
          "id": "prog-uuid-5",
          "title": "Cloud Computing"
        }
      }
    ],
    "pagination": {
      "total": 42,
      "page": 1,
      "totalPages": 9,
      "perPage": 5
    }
  }
}
```

**Status Code:** 200 OK

**Pagination Notes:**

- Total records: 42
- Page size: 5 records per page
- To get page 2: `?page=2`
- Total pages available: 9

---

## 5. Admin Dashboard

**Endpoint:** `GET /api/v1/dashboard/admin`

**Authorization:** Admin only

**Description:** Get comprehensive admin dashboard with statistics, graphs, and tables.

**Query Parameters:** None

**Response:**

```json
{
  "success": true,
  "message": "Admin dashboard data fetched successfully",
  "data": {
    "data": {
      "overview": {
        "totalProgrammes": 15,
        "totalProgrammeWindows": 42,
        "totalEmployers": 28,
        "totalLearners": 490,
        "totalApplications": 1250
      },
      "applicantsByProgramme": [
        {
          "programmeWindowId": "uuid-1",
          "programmeWindowName": "2025 Bursary for Employed",
          "programmeName": "Software Development",
          "applicantCount": 125
        }
      ],
      "learnersByRace": [
        {
          "race": "Black",
          "count": 350
        }
      ],
      "learnersByProgrammeInterest": [
        {
          "programmeId": "uuid-1",
          "programmeName": "Software Development",
          "learnerCount": 156
        }
      ],
      "learnersByProvince": [
        {
          "province": "Gauteng",
          "learnerCount": 245
        }
      ],
      "applicantsOverTime": [
        {
          "financialYear": "FY2025/2026",
          "months": [...],
          "totalApplicants": 500,
          "totalApplications": 600
        }
      ],
      "programmeWindowsTable": [
        {
          "id": "uuid-1",
          "programmeWindow": "2025 Bursary",
          "programme": "Software Development",
          "employer": "Tech Company Inc",
          "status": "active",
          "applicantCount": 125,
          "datePosted": "2025-01-15T00:00:00Z",
          "dateClosed": "2025-03-15T23:59:59Z",
          "dateOpened": "2025-01-15T00:00:00Z"
        }
      ]
    }
  }
}
```

**Status Code:** 200 OK

---

## 6. Employer Dashboard

**Endpoint:** `GET /api/v1/dashboard/employer`

**Authorization:** Employer only

**Description:** Get employer-specific dashboard with their windows and applications.

**Query Parameters:** None

**Response:**

```json
{
  "success": true,
  "message": "Employer dashboard data fetched successfully",
  "data": {
    "data": {
      "profile": {
        "companyName": "Tech Solutions Inc",
        "status": "approved",
        "isActive": true
      },
      "overview": {
        "totalWindows": 8,
        "totalApplications": 245,
        "unreadNotifications": 3
      },
      "programmeWindows": {
        "active": 5,
        "inactive": 2,
        "draft": 1,
        "total": 8
      },
      "applications": {
        "submitted": 150,
        "approved": 65,
        "rejected": 30,
        "total": 245
      },
      "recentApplications": [
        {
          "id": "app-uuid-1",
          "learner": "John Doe",
          "email": "john@example.com",
          "programme": "Software Development",
          "programmeWindow": "2025 Bursary",
          "status": "submitted",
          "date": "2025-01-15T10:30:00Z"
        }
      ]
    }
  }
}
```

**Status Code:** 200 OK

---

## 7. Student Dashboard

**Endpoint:** `GET /api/v1/dashboard/student`

**Authorization:** Student only

**Description:** Get student-specific dashboard with applications and opportunities.

**Query Parameters:** None

**Response:**

```json
{
  "success": true,
  "message": "Student dashboard data fetched successfully",
  "data": {
    "data": {
      "profile": {
        "name": "Jane Smith",
        "email": "jane@example.com",
        "profileProgress": 75,
        "completed": false
      },
      "overview": {
        "totalApplications": 5,
        "enrolledProgrammes": 2,
        "availableOpportunities": 8,
        "unreadNotifications": 2
      },
      "applications": {
        "submitted": 3,
        "approved": 1,
        "rejected": 1,
        "total": 5
      },
      "myApplications": [
        {
          "id": "app-uuid-1",
          "programme": "Software Development",
          "programmeWindow": "2025 Bursary",
          "status": "submitted",
          "submittedDate": "2025-01-10T09:00:00Z",
          "windowCloseDate": "2025-03-15T23:59:59Z"
        }
      ],
      "availableOpportunities": [
        {
          "id": "window-uuid-1",
          "programmeWindow": "Q1 2025 Training",
          "programme": "Data Science",
          "description": "First quarter training opportunity",
          "openDate": "2025-01-20T00:00:00Z",
          "closeDate": "2025-04-30T23:59:59Z"
        }
      ]
    }
  }
}
```

**Status Code:** 200 OK

---

## 8. Quick Stats

**Endpoint:** `GET /api/v1/dashboard/quick-stats`

**Authorization:** All authenticated users

**Description:** Get quick statistics optimized for real-time polling. Returns different data based on user type.

**Query Parameters:** None

**Response (Admin):**

```json
{
  "success": true,
  "message": "Quick stats fetched successfully",
  "data": {
    "data": {
      "pendingApprovals": 12,
      "todayApplications": 45,
      "unreadNotifications": 5
    }
  }
}
```

**Response (Employer):**

```json
{
  "success": true,
  "message": "Quick stats fetched successfully",
  "data": {
    "data": {
      "newApplications": 8,
      "unreadNotifications": 2
    }
  }
}
```

**Response (Student):**

```json
{
  "success": true,
  "message": "Quick stats fetched successfully",
  "data": {
    "data": {
      "applicationUpdates": 1,
      "availableWindows": 12,
      "unreadNotifications": 0
    }
  }
}
```

**Status Code:** 200 OK

---

## Error Responses

### 401 Unauthorized

```json
{
  "success": false,
  "message": "Unauthorized",
  "error": "No token provided or invalid token"
}
```

### 403 Forbidden

```json
{
  "success": false,
  "message": "Access denied",
  "error": "User does not have permission for this action"
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "message": "Failed to fetch report statistics",
  "error": "Internal server error"
}
```

---

## Summary Table

| Endpoint                | Method | Auth      | Description                       | Pagination   |
| ----------------------- | ------ | --------- | --------------------------------- | ------------ |
| `/report-stats`         | GET    | Admin     | Overall application statistics    | No           |
| `/analytics`            | GET    | Admin     | Detailed analytics & demographics | No           |
| `/programmes`           | GET    | Admin     | List all programmes               | Yes (5/page) |
| `/programme-windows`    | GET    | Admin     | List all programme windows        | Yes (5/page) |
| `/admin`                | GET    | Admin     | Admin dashboard full view         | No           |
| `/employer`             | GET    | Employer  | Employer dashboard                | No           |
| `/student`              | GET    | Student   | Student dashboard                 | No           |
| `/quick-stats`          | GET    | All Users | Real-time quick stats             | No           |
| `/fix-profile-progress` | POST   | Admin     | Recalculate user profiles         | No           |

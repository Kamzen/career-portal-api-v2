# FASSET Career Portal - Database Entity Relationship Diagram

## Database Schema Overview

This document contains the Entity Relationship Diagram (ERD) for the FASSET Career Portal API database.

```mermaid
erDiagram
    %% Core User Management
    User ||--o| StudentInformation : "has"
    User ||--o| EmployerInformation : "has"
    User ||--o| Address : "has"
    User ||--o| BasicEducation : "has"
    User ||--o{ TertiaryEducation : "has many"
    User ||--o{ ProfessionalSkill : "has many"
    User ||--o{ CertificateAndTraning : "has many"
    User ||--o{ Document : "uploads"
    User ||--o{ EmployerFilter : "creates"
    User ||--o{ Notification : "receives"
    User ||--o{ Notification : "sends"

    %% Programme Management
    Programme ||--o{ LearnerProgramme : "enrolls"
    Programme ||--o{ ProgrammeWindow : "has windows"

    %% Programme Window Management
    User ||--o{ ProgrammeWindow : "creates"
    ProgrammeWindow ||--o{ ProgrammeWindowDocument : "requires"
    ProgrammeWindow ||--o{ LearnerApplication : "receives"
    ProgrammeWindow ||--o{ ApplicationQuestion : "has"
    ProgrammeWindow ||--o{ ProgrammeWindowApproval : "tracked by"

    %% Learner Applications
    User ||--o{ LearnerApplication : "applies"
    User ||--o{ LearnerApplication : "reviews"
    LearnerApplication ||--o{ LearnerApplicationDocument : "contains"
    LearnerApplication ||--o{ ApplicationComment : "has"
    LearnerApplication ||--o{ ApplicationAnswer : "has"

    %% Application Q&A
    ApplicationQuestion ||--o{ ApplicationAnswer : "answered by"

    %% Learner Programme Enrollment
    User ||--o{ LearnerProgramme : "enrolled in"

    %% Employer Approval
    User ||--o{ EmployerApproval : "employer"
    User ||--o{ EmployerApproval : "approver"

    %% Programme Window Approval
    User ||--o{ ProgrammeWindowApproval : "approves"

    %% Entity Definitions

    User {
        UUID id PK
        TEXT firstName
        TEXT lastName
        TEXT email "unique"
        TEXT password
        TEXT userType "student, employer, admin"
        TEXT phoneNumber
        TEXT gender
        TEXT title
        BOOLEAN isActive "default true"
        BOOLEAN isEmailConfirmed "default false"
        TEXT verificationCode
        DATE verificationExpiry
        TEXT resetPasswordToken
        DATE resetPasswordExpiry
        INTEGER profileProgress "default 0"
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    StudentInformation {
        UUID id PK
        UUID userId FK
        TEXT rsaId
        TEXT identificationNumber
        TEXT passportNumber
        TEXT disbility
        TEXT careerStatus
        TEXT mobileNumber
        TEXT race
        BOOLEAN completed
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    EmployerInformation {
        UUID id PK
        UUID userId FK
        TEXT companyName "not null"
        TEXT registrationNumber
        TEXT industry
        TEXT companySize
        TEXT contactNumber
        TEXT website
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    Address {
        UUID id PK
        UUID userId FK
        TEXT country
        TEXT province
        TEXT city
        TEXT postalCode
        TEXT streetNumber
        TEXT streetName
        TEXT suburb
        TEXT addressType
        BOOLEAN completed
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    BasicEducation {
        UUID id PK
        UUID userId FK
        TEXT institution
        TEXT highestGrade
        TEXT startDate
        TEXT endDate
        BOOLEAN completed
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    TertiaryEducation {
        UUID id PK
        UUID userId FK
        TEXT institution
        TEXT qualification
        TEXT fieldOfStudy
        TEXT startDate
        TEXT endDate
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    ProfessionalSkill {
        UUID id PK
        UUID userId FK
        TEXT skillName
        TEXT proficiencyLevel
        TEXT yearsOfExperience
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    CertificateAndTraning {
        UUID id PK
        UUID userId FK
        TEXT certificateName
        TEXT issuingOrganization
        TEXT issueDate
        TEXT expiryDate
        TEXT credentialId
        TEXT credentialUrl
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    Document {
        UUID id PK
        UUID userId FK
        TEXT documentName
        TEXT documentType
        TEXT documentUrl
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    Programme {
        UUID id PK
        TEXT title "not null"
        TEXT description "not null"
        TEXT duration "not null"
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    ProgrammeWindow {
        UUID id PK
        UUID programmeId FK "not null"
        UUID userId FK "not null"
        TEXT programmeWindowName "not null"
        TEXT description
        DATE openDate "not null"
        DATE closeDate "not null"
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    ProgrammeWindowApproval {
        UUID id PK
        UUID programmeWindowId FK "not null"
        UUID userId FK "not null"
        TEXT approvalStatus "draft, submitted, approved, rejected, published"
        TEXT comment
        DATE dateCreated
        DATE dateUpdated
    }

    ProgrammeWindowDocument {
        UUID id PK
        UUID programmeWindowId FK "not null"
        TEXT documentType "not null"
        TEXT documentName "not null"
        TEXT description
        BOOLEAN isRequired "default true"
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    ApplicationQuestion {
        UUID id PK
        UUID programmeWindowId FK "not null"
        TEXT questionText "not null"
        TEXT questionType "text, textarea, radio, checkbox, select, file, date"
        JSONB options
        BOOLEAN isRequired "default true"
        INTEGER order "default 0"
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    LearnerApplication {
        UUID id PK
        UUID programmeWindowId FK "not null"
        UUID learnerId FK "not null"
        TEXT applicationStatus "pending, approved, rejected, shortlisted"
        UUID reviewedBy FK
        DATE reviewedAt
        TEXT reviewComments
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    LearnerApplicationDocument {
        UUID id PK
        UUID learnerApplicationId FK "not null"
        UUID programmeWindowDocumentId FK "not null"
        TEXT documentUrl "not null"
        TEXT documentName "not null"
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    ApplicationAnswer {
        UUID id PK
        UUID learnerApplicationId FK "not null"
        UUID applicationQuestionId FK "not null"
        TEXT answerText
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    ApplicationComment {
        UUID id PK
        UUID learnerApplicationId FK "not null"
        UUID userId FK "not null"
        TEXT comment "not null"
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    LearnerProgramme {
        UUID id PK
        UUID userId FK "not null"
        UUID programmeId FK
        BOOLEAN completed
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    EmployerFilter {
        UUID id PK
        UUID userId FK "not null"
        TEXT filterName
        JSONB filterCriteria
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    EmployerApproval {
        UUID id PK
        UUID employerId FK "not null"
        UUID approvedBy FK
        TEXT approvalStatus "pending, approved, rejected"
        TEXT comment
        DATE approvedAt
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }

    Notification {
        UUID id PK
        UUID recipientId FK
        UUID senderId FK
        TEXT notificationType "not null"
        TEXT title "not null"
        TEXT message "not null"
        UUID referenceId
        TEXT referenceType "User, ProgrammeWindow, ApplicationComment"
        BOOLEAN isRead "default false"
        DATE readAt
        TEXT actionUrl
        TEXT status "default active"
        DATE dateCreated
        DATE dateUpdated
    }
```

## Key Relationships Summary

### User Management

- **User** is the central entity with three types: `student`, `employer`, and `admin`
- Students have: StudentInformation, Address, BasicEducation, TertiaryEducation(s), ProfessionalSkill(s), Certificate(s), Document(s)
- Employers have: EmployerInformation, EmployerApproval records

### Programme & Application Flow

1. **Programme** → Generic programme types (Learnership, Internship, etc.)
2. **ProgrammeWindow** → Time-bound recruitment campaigns for specific programmes
3. **ProgrammeWindowApproval** → Tracks approval workflow (draft → submitted → approved/rejected → published)
4. **LearnerApplication** → Students apply to programme windows
5. **ApplicationAnswer** → Students answer custom questions
6. **LearnerApplicationDocument** → Students upload required documents

### Approval Workflows

- **EmployerApproval**: Tracks employer registration approval by admins
- **ProgrammeWindowApproval**: Tracks programme window submission and approval by admins

### Communication

- **Notification**: System-wide notifications for users
- **ApplicationComment**: Comments on learner applications

## Database Statistics

- **Total Tables**: 22
- **User-Related Tables**: 10
- **Programme-Related Tables**: 5
- **Application-Related Tables**: 6
- **Approval Tables**: 2
- **Communication Tables**: 2

## Conventions

- All tables use UUID as primary keys
- All tables have `status`, `dateCreated`, and `dateUpdated` fields
- Soft deletes implemented through `status` field
- Foreign keys use CASCADE on update, CASCADE/SET NULL on delete

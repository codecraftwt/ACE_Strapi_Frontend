# Dashboard Module — Work Report

## Overview

The `src/components/Dashboard/` module provides two dashboard shells (HOD and Faculty) with reusable sub-components for managing students, notices, department profiles, and user profiles. It comprises **7 JSX components**, **7 CSS files**, and **1 shared stylesheet** (15 files total).

---

## Architecture

```
Routing Layer
  ├── /dashboard         → <Facultydashboard />
  └── /hod-dashboard     → <HODDashboard />

Shared Components (faculty prop passed downward)
  ├── Sidebar             — nav tabs + user card + theme toggle + logout
  ├── Profile             — read-only faculty info display
  ├── StudentEnquiry      — student list + view/send email
  ├── NoticeManagement    — notice CRUD with file upload
  └── DepartmentProfile   — view/edit department info + gallery (HOD only)
```

**Data flow:** Both dashboard shells authenticate → fetch faculty from Strapi → conditionally redirect by designation → render `<Sidebar>` + content area. The `faculty` object (with populated `department`) is fetched once in the parent and passed as a prop to all children. Children derive `deptDocId` from `faculty.department.documentId`.

---

## Tab Structure

| Tab Key | Label | Icon | HOD | Faculty |
|---|---|---|---|---|
| `dashboard` | Dashboard | `HiOutlineSquares2X2` | Welcome card | Welcome card |
| `profile` | (sidebar user card) | — | `Profile` component | `Profile` component |
| `students` | Students | `HiOutlineUserGroup` | `StudentEnquiry` | `StudentEnquiry` |
| `notices` | Notices | `HiOutlineMegaphone` | `NoticeManagement` | `NoticeManagement` |
| `department` | Department | `HiOutlineBuildingLibrary` | `DepartmentProfile` | **No** |

- HOD dashboard: **4 nav tabs** + profile (sidebar) = **5 content views**
- Faculty dashboard: **3 nav tabs** + profile = **4 content views**
- Tab persistence: HOD uses `hodActiveTab`, Faculty uses `facultyActiveTab`

---

## Component Details

### HODDashboard (`HOD/HODDashboard.jsx`)
- **Route:** `/hod-dashboard`
- **Props:** None (standalone route component)
- **APIs:** `GET /api/faculties?populate=*&filters[Email][$eq]={email}`
- **localStorage:** Reads `jwt`, `user`; Writes `hodActiveTab`, `faculty`; Removes `jwt`, `user`, `faculty`, `role` on logout
- **Key logic:** Redirects non-HOD to `/dashboard` via designation check (case-insensitive `"hod"`)

### Facultydashboard (`Faculty/facultydashboard.jsx`)
- **Route:** `/dashboard`
- **Props:** None (standalone route component)
- **APIs:** Same as HOD — `GET /api/faculties?populate=*&filters[Email][$eq]={email}`
- **localStorage:** Reads `jwt`, `user`; Writes `facultyActiveTab`, `faculty`; Removes `jwt`, `user`, `faculty`, `role` on logout
- **Key logic:** Redirects HOD to `/hod-dashboard`

### Sidebar (`Sidebar/Sidebar.jsx`)
- **Props:** `tabs`, `activeTab`, `onTabClick`, `userName`, `photoUrl`, `onViewProfile`, `onLogout`, `mobileOpen`, `onCloseMobile`
- **Key logic:** Renders vertical sidebar + mobile bottom nav. Bottom nav auto-sizes via `grid-template-columns: repeat(${tabs.length + 2}, 1fr)`. Theme toggle via `ThemeContext`.

### Profile (`Profile/Profile.jsx`)
- **Props:** `faculty`
- **Displays:** Name, email, phone, department, qualification, designation, experience, joining date, address, photo
- **Key logic:** Pure read-only. Builds photo URL from `faculty.Profile_photo[0].url` + `config.BASE_URL`.

### StudentEnquiry (`StudentEnquiry/StudentEnquiry.jsx`)
- **Props:** `faculty` (to derive `department.documentId`)
- **APIs:**
  - `GET /api/students?populate=*&filters[department][documentId][$eq]={deptDocId}`
  - `GET /api/send-emails?populate[students]=true&populate[department]=true&populate[course]=true&filters[department][documentId][$eq]={deptDocId}`
  - `POST /api/send-emails` / `PUT /api/send-emails/{id}`
  - `POST /api/send-email/student`
- **Key logic:** Tracks sent emails per student. "Sent" button shows checkmark for previously emailed students; opens modal with pre-filled subject/message for resend. Sends `{ studentId, subject, message }` to custom email endpoint.

### NoticeManagement (`NoticeManagement/NoticeManagement.jsx`)
- **Props:** `faculty`
- **APIs:**
  - `GET /api/notices?populate=*&filters[department][documentId][$eq]={deptDocId}&sort[0]=noticeDate:desc`
  - `POST /api/upload`, `POST /api/notices`, `PUT /api/notices/{id}`, `DELETE /api/notices/{id}`
- **Key logic:** Converts Description to/from Strapi Blocks format. Supports 9 notice types. File attachment upload via `/api/upload`.

### DepartmentProfile (`DepartmentProfile/DepartmentProfile.jsx`)
- **Props:** `faculty`
- **APIs:**
  - `GET /api/departments/{deptDocId}?populate[courses]=true&populate[cutoffs]=true&populate[send_emails]=true&populate[headProfilePhoto]=true&populate[Photos]=true`
  - `POST /api/upload`, `PUT /api/departments/{deptDocId}`
- **Key logic:** Toggle view/edit mode. Converts Blocks fields (description, achievements, vision, mission) on save. Gallery managed via `galleryItems[{id, url, file}]` array. Head photo is admin-managed only (lock badge). "Related Information" accordion for courses, cutoffs, send_emails.

---

## localStorage Keys

| Key | Purpose | Written By |
|---|---|---|
| `jwt` | Auth token for API calls | (Login page) |
| `user` | Parsed Strapi user object | (Login page) |
| `faculty` | Cached faculty record | Both dashboards (init) |
| `role` | Cleaned up on logout | (Legacy) |
| `hodActiveTab` | Persists HOD active tab | HODDashboard |
| `facultyActiveTab` | Persists Faculty active tab | facultydashboard |
| `site-theme` | Dark/light theme | ThemeContext |

---

## Strapi API Endpoints (Complete)

| Method | Endpoint | Component |
|---|---|---|
| `GET` | `/api/faculties?populate=*&filters[Email][$eq]={email}` | Both dashboards |
| `GET` | `/api/students?populate=*&filters[department][documentId][$eq]={deptDocId}` | StudentEnquiry |
| `GET` | `/api/send-emails?populate[students]=true&populate[department]=true&populate[course]=true&filters[department][documentId][$eq]={deptDocId}` | StudentEnquiry |
| `POST` | `/api/send-emails` | StudentEnquiry |
| `PUT` | `/api/send-emails/{docId}` | StudentEnquiry |
| `POST` | `/api/send-email/student` | StudentEnquiry (custom controller) |
| `GET` | `/api/notices?populate=*&filters[department][documentId][$eq]={deptDocId}&sort[0]=noticeDate:desc` | NoticeManagement |
| `POST` | `/api/notices` | NoticeManagement |
| `PUT` | `/api/notices/{docId}` | NoticeManagement |
| `DELETE` | `/api/notices/{docId}` | NoticeManagement |
| `POST` | `/api/upload` | NoticeManagement, DepartmentProfile |
| `GET` | `/api/departments/{deptDocId}?populate[courses]=true&populate[cutoffs]=true&populate[send_emails]=true&populate[headProfilePhoto]=true&populate[Photos]=true` | DepartmentProfile |
| `PUT` | `/api/departments/{deptDocId}` | DepartmentProfile |

**Base URL:** `import.meta.env.VITE_API_URL || "http://localhost:1337"` (config.js)

---

## Error Handling Pattern

| Status | Action |
|---|---|
| `401` | Toast "Session expired" → clear JWT → redirect to `/login` |
| `403` | Toast "permission denied, contact admin" message |
| Other | Toast generic error + console.error |

All API calls use `Authorization: Bearer ${jwt}` header.

---

## Directory Structure

```
src/components/Dashboard/
├── Dashboard.css                              (shared styles)
├── DepartmentProfile/
│   ├── DepartmentProfile.jsx                  (view/edit dept info + gallery)
│   └── DepartmentProfile.css
├── Faculty/
│   └── facultydashboard.jsx                   (faculty dashboard shell)
├── HOD/
│   ├── HODDashboard.jsx                       (HOD dashboard shell)
│   └── HODDashboard.css
├── NoticeManagement/
│   ├── NoticeManagement.jsx                   (notice CRUD)
│   └── NoticeManagement.css
├── Profile/
│   ├── Profile.jsx                            (read-only faculty profile)
│   └── Profile.css
├── Sidebar/
│   ├── Sidebar.jsx                            (nav + user card + theme + logout)
│   └── Sidebar.css
└── StudentEnquiry/
    ├── StudentEnquiry.jsx                     (student list + view/send email)
    └── StudentEnquiry.css
```

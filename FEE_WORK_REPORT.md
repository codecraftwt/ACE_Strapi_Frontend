# Fee Module — Work Report

## Overview
Complete fee management system implemented across Student Portal and Faculty Dashboard, integrated with existing Strapi backend (`fee-structures`, `fee-receipts`, `students-admissions`, `courses`).

---

## 1. Fee Structure Management (Faculty/HOD)

### Files
- `src/components/Dashboard/FeeStructure/FeeStructure.jsx` — CRUD component
- `src/components/Dashboard/FeeStructure/FeeStructure.css` — styles
- `src/components/Dashboard/navigationTabs.js` — added `fee-structure` tab
- `src/components/Dashboard/HODDashboard.jsx` — renders `<FeeStructure />`
- `src/components/Dashboard/FacultyPages.jsx` — exports FeeStructurePage
- `src/App.jsx` — route for `/dashboard/fee-structure`

### Features
| Feature | Details |
|---------|---------|
| **Add Fee Structure** | Modal with course, category (Open/OBC/SC/ST/VJNT/NT/SBC/EWS/TFWS/Other), reimbursement, exam fee, development fee, lab breakage fee, library fee, gymkhana fee, academic year |
| **Edit Fee Structure** | Pre-filled modal, updates existing record |
| **Delete Fee Structure** | Confirmation dialog, toast feedback |
| **Set Base Amount** | Separate modal to set `baseFeeAmount` on a Course record (affects all fee structures for that course) |
| **Pagination** | 7 records per page |
| **Filters** | By course dropdown, by category dropdown |
| **Total Fee** | Calculated as `(baseFeeAmount - reimbursement) + examFee + developmentFee + labBreakageFee + libraryFee + gymkhanaFee` |
| **Department Scope** | Only shows courses belonging to the logged-in faculty's department |

---

## 2. Fee Receipt PDF (Student & Faculty)

### Files
- `src/components/FeeReceipt/FeeReceiptPDF.jsx` — @react-pdf/renderer document
- `src/components/FeeReceipt/` — directory

### Receipt Contents
- College logo, name, address header
- Receipt number + date
- Student information section (name, application ID, department, course, category)
- Fee breakdown table (base fee, reimbursement, exam fee, development fee, library fee, gymkhana fee)
- Totals (total payable, previous paid, current payment, total paid, remaining)
- Payment information (method, date, status)
- Watermark with college logo
- Footer with college name

### UI
- "View" button opens preview modal
- "Download PDF" button generates downloadable file
- Modal overlay with close button

---

## 3. Admission Receipt PDF — Student Photo

### Files
- `src/components/AdmissionReceipt/AdmissionReceipt.jsx`

### Change
- Added passport-style photo (75×90) on the right side of Personal Information section
- Photo fetched from `student.studentPhoto.url`, converted to base64 for PDF rendering
- `StudentInfo.jsx` passes `photo` prop with full URL

---

## 4. Student Portal — Fee Payment Page

### Files
- `src/components/StudentPortal/StudentFeePayment.jsx`
- `src/components/StudentPortal/StudentPortal.css` (added `.fee-*` classes)

### Sections
| Section | Details |
|---------|---------|
| **Fee Account Header** | Title + subtitle + payment status badge (Pending/Paid/Failed/Refunded) with color-coded border |
| **Fee Summary** | 4-column grid: Total Course Fee, Total Paid (green), Remaining Amount (red if due), Payment Status |
| **Fee Breakdown** | Table: Base Fee, Reimbursement, Exam Fee, Development Fee, Library Fee, Gymkhana Fee, Final Payable Fee — fetched from fee-structures API matching course + category |
| **Payment History** | Table with #, Receipt No (monospace), Payment Date, Method (bordered badge), Amount, Download action |
| **Empty State** | Centered icon + "No payment records yet" message |
| **Paid Banner** | Green footer bar "No outstanding dues" when fully paid |

### States
- **Loading** — spinner + "Loading payment details..."
- **No Category** — yellow warning banner redirecting to My Info
- **No Receipts** — empty state with icon
- **Fully Paid** — green summary values + footer banner

### Redeisgn History
- Originally had gradient summary cards (removed)
- Originally had progress bar (removed per request)
- Final: formal college ERP style — white backgrounds, navy headers, gray borders, minimal colors

---

## 5. Faculty Dashboard — Student Admissions (Fee Integration)

### Files
- `src/components/Dashboard/StudentAdmissions/StudentAdmissions.jsx`

### Table Columns (Fee-related)
| Column | Details |
|--------|---------|
| Payable (₹) | `totalPayableFee` from admission record |
| Paid (₹) | `totalPaidFee`, shown in green |
| Remaining (₹) | `remainingFee`, red if > 0, green if clear |

### Removed Columns
- Date of Birth, Email, Phone, Department (to reduce clutter)

### Pay Fee Button
- Green rupee icon per row (visible when `remainingFee > 0`)
- Opens Pay Fee modal

### Pay Fee Modal
| Field | Details |
|-------|---------|
| Student info | Name, application ID, course/semester, category |
| Fee Breakdown | Base Fee, Reimbursement, Exam Fee, Development Fee, Library Fee, Gymkhana Fee, Total Payable, Total Paid, Remaining — fetched from fee-structures API |
| Remaining After Payment | Live preview as user types amount (green box) |
| Payment Amount | Number input, max = remaining fee, hint shows max |
| Payment Method | Dropdown: Cash, UPI, Card, Bank Transfer, Cheque, Online |
| Payment Date | Date input, defaults to today, max = today |

### Pay Fee Logic
1. Validates amount > 0
2. Generates receipt number: `FEE-{year}-{shortId}`
3. POSTs to `/api/fee-receipts` with full fee breakdown
4. PUTs to `/api/students-admissions` updating `totalPaidFee`, `remainingFee`, `paymentStatus`
5. Payment status: `"Paid"` if remaining ≤ 0, `"Pending"` otherwise
6. Refreshes table on success

### Category Dropdown
- Added to Create/Edit Admission modal
- Same options as Student Profile: Open, OBC, SC, ST, VJNT, NT, SBC, EWS, TFWS, Other
- Validated as required
- Sent in API payload

### Auto Fee Calculation on Category Save
After saving an admission (create or edit), the system:
1. Fetches fee structure matching course + category
2. Fetches course `baseFeeAmount`
3. Calculates `totalPayableFee = (baseFee - reimbursement) + examFee + devFee + labBreakageFee + libraryFee + gymkhanaFee`
4. If `totalPaidFee > 0`: keeps it, recalculates `remainingFee = totalPayableFee - totalPaidFee`
5. If `totalPaidFee = 0`: sets `totalPaidFee = 0`, `remainingFee = totalPayableFee`
6. Updates paymentStatus: `"Paid"` / `"Pending"`

---

## 6. API Service Layer

### File
- `src/services/examService.js`

### Fee Endpoints
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/fee-receipts` | Create fee receipt |
| GET | `/api/fee-receipts?filters[...]` | Get receipts by student |
| GET | `/api/fee-structures?populate=*` | List all fee structures |
| GET | `/api/fee-structures?filters[course][...]` | Filter by course |
| POST | `/api/fee-structures` | Create fee structure |
| PUT | `/api/fee-structures/:id` | Update fee structure |
| DELETE | `/api/fee-structures/:id` | Delete fee structure |
| PUT | `/api/courses/:id` | Update course baseFeeAmount |

---

## 7. Database Fields Used

### students-admissions
| Field | Type | Purpose |
|-------|------|---------|
| `studnetCategory` | text | Student category for fee calculation |
| `totalPayableFee` | number | Total fee payable |
| `totalPaidFee` | number | Total amount paid |
| `remainingFee` | number | Outstanding balance |
| `paymentStatus` | enum | Pending / Paid / Failed / Refunded |

### courses
| Field | Type | Purpose |
|-------|------|---------|
| `baseFeeAmount` | number | Base fee for the course |

### fee-structures
| Field | Type | Purpose |
|-------|------|---------|
| `course` | relation | Linked course |
| `studnetCategory` | text | Category this fee applies to |
| `reimbursementAmount` | number | Reimbursement deduction |
| `examFee` | number | Exam fee component |
| `developmentFee` | number | Development fee component |
| `labBreakageFee` | number | Lab breakage fee component |
| `libraryFee` | number | Library fee component |
| `gymkhanaFee` | number | Gymkhana fee component |
| `academicYear` | text | Academic year |

### fee-receipts
| Field | Type | Purpose |
|-------|------|---------|
| `receiptNumber` | text | Auto-generated receipt number |
| `paymentAmount` | number | Amount paid |
| `paymentDate` | date | Date of payment |
| `Paymethod` | enum | Cash/UPI/Card/Bank Transfer/Cheque/Online |
| `baseFee` → `gymkhanaFee` | number | Fee breakdown snapshot |
| `totalPayableFee` | number | Total payable at time of payment |
| `previousPaidFee` | number | Amount paid before this payment |
| `currentPaymentAmount` | number | This payment amount |
| `totalPaidFee` | number | Cumulative paid after this payment |
| `remainingFee` | number | Remaining after this payment |
| `students_admission` | relation | Linked student admission |

---

## 8. Navigation Labels Updated

| File | Change |
|------|--------|
| `navigationTabs.js` | "Students" → "Enquiries" (both facultyTabs and hodTabs) |
| `navigationTabs.js` | "Admissions" → "Student Management" (both facultyTabs and hodTabs) |

---

## Files Modified/Created Summary

| File | Action |
|------|--------|
| `src/components/Dashboard/FeeStructure/FeeStructure.jsx` | **Created** |
| `src/components/Dashboard/FeeStructure/FeeStructure.css` | **Created** |
| `src/components/FeeReceipt/FeeReceiptPDF.jsx` | **Created** |
| `src/components/StudentPortal/StudentFeePayment.jsx` | **Created → Rewritten ×2** |
| `src/components/AdmissionReceipt/AdmissionReceipt.jsx` | **Modified** (photo support) |
| `src/components/StudentPortal/StudentInfo.jsx` | **Modified** (category, photo prop) |
| `src/components/StudentPortal/StudentWelcome.jsx` | **Modified** (category banner) |
| `src/components/StudentPortal/StudentPortal.css` | **Modified** (fee-* classes) |
| `src/components/Dashboard/StudentAdmissions/StudentAdmissions.jsx` | **Modified** (fee columns, pay modal, category, auto-calc) |
| `src/components/Dashboard/StudentAdmissions/StudentAdmissions.css` | **Modified** (number input, modal-lg, pay btn) |
| `src/components/Dashboard/navigationTabs.js` | **Modified** (labels, fee-structure tab) |
| `src/components/Dashboard/HODDashboard.jsx` | **Modified** (FeeStructure render) |
| `src/components/Dashboard/FacultyPages.jsx` | **Modified** (FeeStructurePage export) |
| `src/App.jsx` | **Modified** (fee-structure route) |
| `src/services/examService.js` | **Modified** (fee APIs) |
| `src/components/Departments/Courses.jsx` | **Modified** (baseFeeAmount column) |

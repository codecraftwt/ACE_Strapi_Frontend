import {
  HiOutlineUser,
  HiOutlineAcademicCap,
} from "react-icons/hi2";
import AdmissionReceipt from "../AdmissionReceipt/AdmissionReceipt";
import { STATUS_CONFIG } from "./StudentWelcome";

function formatDate(dateStr) {
  if (!dateStr) return "\u2014";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1]} ${parts[0]}`;
}

export default function StudentInfo({ student, logoUrl, collegeAddress }) {
  const status = student.admissionStatus || "Pending";
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;

  return (
    <>
      <div className="sp-info-grid">
        <div className="sp-section-card">
          <div className="sp-section-header">
            <HiOutlineUser />
            <span>Personal Information</span>
          </div>
          <div className="sp-section-body">
            <div className="sp-info-row">
              <span className="sp-info-label">Full Name</span>
              <span className="sp-info-value">{student.fullName || "\u2014"}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">Email</span>
              <span className="sp-info-value">{student.email || "\u2014"}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">Phone</span>
              <span className="sp-info-value">{student.phone || "\u2014"}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">DOB</span>
              <span className="sp-info-value">{formatDate(student.dateOfBirth)}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">Gender</span>
              <span className="sp-info-value">{student.Gender || "\u2014"}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">Address</span>
              <span className="sp-info-value">{student.address || "\u2014"}</span>
            </div>
          </div>
        </div>

        <div className="sp-section-card">
          <div className="sp-section-header">
            <HiOutlineAcademicCap />
            <span>Academic Information</span>
          </div>
          <div className="sp-section-body">
            <div className="sp-info-row">
              <span className="sp-info-label">Application ID</span>
              <span className="sp-info-value sp-app-id">{student.applicationID}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">Department</span>
              <span className="sp-info-value">{student.department?.deptName || "\u2014"}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">Course</span>
              <span className="sp-info-value">{student.course?.courseName || "\u2014"}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">Semester</span>
              <span className="sp-info-value">{student.Semester || "\u2014"}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">Payment</span>
              <span className="sp-info-value">{student.paymentStatus || "\u2014"}</span>
            </div>
            <div className="sp-info-row">
              <span className="sp-info-label">Status</span>
              <span className="sp-info-value" style={{ color: statusCfg.color, fontWeight: 700 }}>
                {statusCfg.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="sp-receipt-section">
        <div className="sp-section-card">
          <div className="sp-section-body" style={{ padding: "16px 20px" }}>
            <AdmissionReceipt
              applicationId={student.applicationID}
              name={student.fullName}
              email={student.email}
              phone={student.phone}
              dob={student.dateOfBirth}
              gender={student.Gender}
              address={student.address}
              department={student.department?.deptName}
              course={student.course?.courseName}
              logo={logoUrl}
              collegeAddress={collegeAddress}
              className="sa-btn sa-btn-download"
            />
          </div>
        </div>
      </div>
    </>
  );
}

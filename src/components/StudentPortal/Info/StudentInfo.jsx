import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlineUser,
  HiOutlineAcademicCap,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
} from "react-icons/hi2";
import config from "../../../config";
import { getMediaUrl } from "../../../utils/media.js";
import AdmissionReceipt from "../../AdmissionReceipt/AdmissionReceipt";
import { STATUS_CONFIG } from "../Welcome/StudentWelcome";

const STUDENT_CATEGORIES = [
  "Open", "OBC", "SC", "ST", "VJNT", "NT", "SBC", "EWS", "TFWS", "Other"
];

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

  const [category, setCategory] = useState("");
  const [saving, setSaving] = useState(false);

  const needsCategory = !student.studnetCategory;

  const handleSaveCategory = async () => {
    if (!category) {
      toast.error("Please select a category");
      return;
    }
    setSaving(true);
    try {
      await axios.put(
        `${config.BASE_URL}/api/students-admissions/${student.documentId}`,
        { data: { studnetCategory: category } },
        { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
      );
      toast.success("Category saved successfully");
      const stored = JSON.parse(localStorage.getItem("student") || "{}");
      stored.studnetCategory = category;
      localStorage.setItem("student", JSON.stringify(stored));
      student.studnetCategory = category;
    } catch {
      toast.error("Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {needsCategory && (
        <div className="sp-status-banner" style={{ background: "#fef3c7", borderColor: "#fde68a", marginBottom: 18 }}>
          <HiOutlineExclamationTriangle style={{ color: "#d97706", width: 28, height: 28 }} />
          <div className="sp-status-info">
            <div className="sp-status-label" style={{ color: "#d97706" }}>
              Category Not Set
            </div>
            <div className="sp-status-desc">
              Please set your student category below.
            </div>
          </div>
        </div>
      )}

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
              <span className="sp-info-label">Student Category</span>
              <span className="sp-info-value">
                {student.studnetCategory ? (
                  <span style={{ color: "#1e3a8a", fontWeight: 700 }}>{student.studnetCategory}</span>
                ) : (
                  <span style={{ color: "#d97706" }}>Not set</span>
                )}
              </span>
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

      {needsCategory && (
        <div className="sp-section-card" style={{ marginTop: 18 }}>
          <div className="sp-section-header">
            <HiOutlineAcademicCap />
            <span>Set Category</span>
          </div>
          <div className="sp-section-body">
            <div className="sp-info-row">
              <span className="sp-info-label">Category</span>
              <span className="sp-info-value">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{
                    padding: "4px 8px",
                    borderRadius: 4,
                    border: "1px solid #d1d5db",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <option value="">Select category</option>
                  {STUDENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </span>
            </div>
            <div style={{ marginTop: 12, textAlign: "right" }}>
              <button
                className="sa-btn sa-btn-primary"
                onClick={handleSaveCategory}
                disabled={saving || !category}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <HiOutlineCheckCircle />
                {saving ? "Saving..." : "Save Category"}
              </button>
            </div>
          </div>
        </div>
      )}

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
              photo={getMediaUrl(student.studentPhoto)}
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

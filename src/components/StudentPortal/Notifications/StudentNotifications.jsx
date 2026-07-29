import { useState } from "react";
import {
  HiOutlineBell,
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineBookOpen,
  HiOutlineAcademicCap,
  HiOutlineBuildingLibrary,
  HiOutlineClipboardDocument,
  HiOutlineXMark,
} from "react-icons/hi2";
import "./StudentNotifications.css";

function formatTime(timeStr) {
  if (!timeStr) return "";
  const parts = timeStr.split(":");
  if (parts.length < 2) return timeStr;
  let h = parseInt(parts[0], 10);
  const m = parts[1];
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function StudentNotifications({ studentExams }) {
  const [detailExam, setDetailExam] = useState(null);
  const [filter, setFilter] = useState("all");

  const exams = studentExams || [];

  const filtered = filter === "all"
    ? exams
    : exams.filter((e) => e.examTiype?.trim() === filter);

  return (
    <div className="sn-page">
      <div className="sn-header">
        <div className="sn-header-left">
          <div className="sn-header-icon">
            <HiOutlineBell size={20} />
          </div>
          <div>
            <h2 className="sn-title">Exam Notifications</h2>
            <p className="sn-subtitle">
              {exams.length > 0
                ? `You have ${exams.length} upcoming exam${exams.length > 1 ? "s" : ""}`
                : "No exams scheduled for you yet"}
            </p>
          </div>
        </div>
        <div className="sn-filters">
          {["all", "Unit Test", "Internal", "Semester Exam"].map((f) => (
            <button
              key={f}
              type="button"
              className={`sn-filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>
      </div>

      {exams.length === 0 ? (
        <div className="sn-empty">
          <div className="sn-empty-icon">
            <HiOutlineBell size={48} />
          </div>
          <h3>No Notifications</h3>
          <p>You will see exam notifications here once exams are published for your department, course, and semester.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="sn-empty">
          <div className="sn-empty-icon">
            <HiOutlineBell size={48} />
          </div>
          <h3>No {filter} Exams</h3>
          <p>No {filter} exams found. Try a different filter.</p>
        </div>
      ) : (
        <div className="sn-grid">
          {filtered.map((exam) => {
            const isUnitTest = exam.examTiype?.trim() === "Unit Test";
            const isInternal = exam.examTiype?.trim() === "Internal";
            const hasSchedule = isUnitTest || isInternal;

            return (
              <button
                key={exam.documentId}
                type="button"
                className="sn-card"
                onClick={() => setDetailExam(exam)}
              >
                <div className="sn-card-top">
                  <span className={`sn-card-type ${isUnitTest ? "unit" : isInternal ? "internal" : "semester"}`}>
                    {exam.examTiype}
                  </span>
                  <span className="sn-card-time">{timeAgo(exam.createdAt)}</span>
                </div>

                <h3 className="sn-card-title">{exam.examName}</h3>

                <div className="sn-card-meta">
                  <span className="sn-card-meta-item">
                    <HiOutlineAcademicCap size={14} />
                    {exam.course?.courseName || "—"}
                  </span>
                  <span className="sn-card-meta-item">
                    <HiOutlineBookOpen size={14} />
                    {exam.Semester}
                  </span>
                </div>

                {hasSchedule && (exam.TestDate || exam.TestTime) && (
                  <div className="sn-card-schedule">
                    {exam.TestDate && (
                      <span className="sn-schedule-item">
                        <HiOutlineCalendarDays size={14} />
                        {formatDate(exam.TestDate)}
                      </span>
                    )}
                    {exam.TestTime && (
                      <span className="sn-schedule-item">
                        <HiOutlineClock size={14} />
                        {formatTime(exam.TestTime)}
                      </span>
                    )}
                  </div>
                )}

                {exam.subjects?.length > 0 && (
                  <div className="sn-card-subjects">
                    {exam.subjects.slice(0, 3).map((s) => (
                      <span key={s.documentId} className="sn-subject-chip">
                        {s.subjectName}
                      </span>
                    ))}
                    {exam.subjects.length > 3 && (
                      <span className="sn-subject-chip more">
                        +{exam.subjects.length - 3}
                      </span>
                    )}
                  </div>
                )}

                <div className="sn-card-footer">
                  <span className="sn-card-dept">
                    <HiOutlineBuildingLibrary size={13} />
                    {exam.department?.deptName || "—"}
                  </span>
                  <span className="sn-card-arrow">&rarr;</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {detailExam && (
        <div className="sn-overlay" onClick={() => setDetailExam(null)}>
          <div className="sn-detail" onClick={(e) => e.stopPropagation()}>
            <div className="sn-detail-header">
              <div className="sn-detail-header-left">
                <span className={`sn-card-type ${detailExam.examTiype?.trim() === "Unit Test" ? "unit" : detailExam.examTiype?.trim() === "Internal" ? "internal" : "semester"}`}>
                  {detailExam.examTiype}
                </span>
                <h3>{detailExam.examName}</h3>
              </div>
              <button type="button" className="sn-detail-close" onClick={() => setDetailExam(null)}>
                <HiOutlineXMark size={20} />
              </button>
            </div>

            <div className="sn-detail-body">
              <div className="sn-detail-grid">
                <div className="sn-detail-field">
                  <HiOutlineAcademicCap size={16} />
                  <div>
                    <span className="sn-detail-label">Course</span>
                    <span className="sn-detail-value">{detailExam.course?.courseName || "—"}</span>
                  </div>
                </div>
                <div className="sn-detail-field">
                  <HiOutlineBuildingLibrary size={16} />
                  <div>
                    <span className="sn-detail-label">Department</span>
                    <span className="sn-detail-value">{detailExam.department?.deptName || "—"}</span>
                  </div>
                </div>
                <div className="sn-detail-field">
                  <HiOutlineBookOpen size={16} />
                  <div>
                    <span className="sn-detail-label">Semester</span>
                    <span className="sn-detail-value">{detailExam.Semester || "—"}</span>
                  </div>
                </div>
                <div className="sn-detail-field">
                  <HiOutlineClipboardDocument size={16} />
                  <div>
                    <span className="sn-detail-label">Exam Type</span>
                    <span className="sn-detail-value">{detailExam.examTiype || "—"}</span>
                  </div>
                </div>
              </div>

              {(detailExam.TestDate || detailExam.TestTime) && (
                <div className="sn-detail-schedule">
                  <h4>Exam Schedule</h4>
                  <div className="sn-detail-schedule-items">
                    {detailExam.TestDate && (
                      <div className="sn-detail-schedule-item">
                        <HiOutlineCalendarDays size={18} />
                        <div>
                          <span>Date</span>
                          <strong>{formatDate(detailExam.TestDate)}</strong>
                        </div>
                      </div>
                    )}
                    {detailExam.TestTime && (
                      <div className="sn-detail-schedule-item">
                        <HiOutlineClock size={18} />
                        <div>
                          <span>Time</span>
                          <strong>{formatTime(detailExam.TestTime)}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {detailExam.subjects?.length > 0 && (
                <div className="sn-detail-subjects">
                  <h4>Subjects</h4>
                  <div className="sn-detail-subject-list">
                    {detailExam.subjects.map((s) => (
                      <div key={s.documentId} className="sn-detail-subject-row">
                        <div className="sn-detail-subject-info">
                          <HiOutlineBookOpen size={14} />
                          <span className="sn-detail-subject-name">{s.subjectName}</span>
                          <span className="sn-detail-subject-code">{s.SubjectCode}</span>
                        </div>
                        <span className="sn-detail-subject-sem">{s.semester}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

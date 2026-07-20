import toast from "react-hot-toast";
import {
  HiOutlineBookOpen,
  HiOutlineCalendarDays,
  HiOutlineClipboardDocumentCheck,
  HiOutlineDocumentDuplicate,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineArrowPath,
  HiOutlineExclamationTriangle,
} from "react-icons/hi2";

const STATUS_CONFIG = {
  Pending: { icon: HiOutlineClock, color: "#d97706", bg: "#fffbeb", border: "#fde68a", label: "Pending Review" },
  Approved: { icon: HiOutlineCheckCircle, color: "#059669", bg: "#ecfdf5", border: "#a7f3d0", label: "Approved" },
  Rejected: { icon: HiOutlineXCircle, color: "#dc2626", bg: "#fef2f2", border: "#fecaca", label: "Rejected" },
  Waitlisted: { icon: HiOutlineArrowPath, color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe", label: "Waitlisted" },
};

export { STATUS_CONFIG };

export default function StudentWelcome({ student, onTabClick }) {
  const status = student.admissionStatus || "Pending";
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const StatusIcon = statusCfg.icon;
  const isApproved = status === "Approved";
  const userName = student.fullName || "Student";

  const lockedSections = [
    { icon: HiOutlineBookOpen, label: "Syllabus", key: "syllabus" },
    { icon: HiOutlineCalendarDays, label: "Time Table", key: "timetable" },
    { icon: HiOutlineClipboardDocumentCheck, label: "Attendance", key: "attendance" },
    { icon: HiOutlineDocumentDuplicate, label: "Results", key: "results" },
  ];

  const needsCategory = !student.studnetCategory;

  return (
    <>
      <div className="sp-welcome">
        <div className="sp-welcome-card">
          <h1>Welcome, <span>{userName}</span></h1>
          <p>Student Portal &mdash; {student.applicationID}</p>
        </div>
      </div>

      {needsCategory && (
        <div className="sp-status-banner" style={{ background: "#fef3c7", borderColor: "#fde68a", marginBottom: 18, cursor: "pointer" }} onClick={() => onTabClick("info")}>
          <HiOutlineExclamationTriangle style={{ color: "#d97706", width: 28, height: 28 }} />
          <div className="sp-status-info">
            <div className="sp-status-label" style={{ color: "#d97706" }}>
              Student Category Not Set
            </div>
            <div className="sp-status-desc">
              Click here to set your category in My Info.
            </div>
          </div>
        </div>
      )}

      <div className="sp-status-banner" style={{ background: statusCfg.bg, borderColor: statusCfg.border }}>
        <StatusIcon style={{ color: statusCfg.color, width: 28, height: 28 }} />
        <div className="sp-status-info">
          <div className="sp-status-label" style={{ color: statusCfg.color }}>
            Admission Status: {statusCfg.label}
          </div>
          {!isApproved && (
            <div className="sp-status-desc">
              Syllabus, Time Table, Attendance, and Results are locked until your admission is approved.
            </div>
          )}
        </div>
      </div>

      <div className="sp-locked-grid">
        {lockedSections.map((item) => {
          const Icon = item.icon;
          const locked = !isApproved;
          return (
            <div
              key={item.key}
              className={`sp-locked-card ${locked ? "sp-locked-disabled" : ""}`}
              onClick={() => {
                if (locked) {
                  toast.error("This section is locked until your admission is approved.");
                } else {
                  onTabClick(item.key);
                }
              }}
            >
              <div className="sp-locked-icon">
                <Icon />
              </div>
              <span className="sp-locked-label">{item.label}</span>
              {locked && <span className="sp-locked-badge">Locked</span>}
            </div>
          );
        })}
      </div>
    </>
  );
}

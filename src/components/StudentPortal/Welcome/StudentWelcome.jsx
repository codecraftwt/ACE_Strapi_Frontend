import { useEffect, useState } from "react";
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
  HiOutlineLockClosed,
  HiOutlineUser,
  HiOutlineCurrencyRupee,
  HiOutlineDocumentCheck,
} from "react-icons/hi2";

const STATUS_CONFIG = {
  Pending: { icon: HiOutlineClock, label: "Pending Review" },
  Approved: { icon: HiOutlineCheckCircle, label: "Approved" },
  Rejected: { icon: HiOutlineXCircle, label: "Rejected" },
  Waitlisted: { icon: HiOutlineArrowPath, label: "Waitlisted" },
};

export { STATUS_CONFIG };

const cards = [
  { icon: HiOutlineUser, label: "My Info", desc: "Personal & academic details", key: "info", locked: false },
  { icon: HiOutlineCurrencyRupee, label: "Pay Fees", desc: "Fee receipts & payments", key: "pay-fees", locked: false },
  { icon: HiOutlineClipboardDocumentCheck, label: "Attendance", desc: "View attendance records", key: "attendance", locked: true },
  { icon: HiOutlineDocumentDuplicate, label: "Results", desc: "View exam results", key: "results", locked: true },
];

export default function StudentWelcome({ student, onTabClick }) {
  const [visible, setVisible] = useState(false);
  const status = student.admissionStatus || "Pending";
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const StatusIcon = statusCfg.icon;
  const isApproved = status === "Approved";
  const userName = student.fullName || "Student";
  const needsCategory = !student.studnetCategory;

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  const handleClick = (item) => {
    if (item.locked && !isApproved) {
      toast.error("This section is locked until your admission is approved.");
      return;
    }
    onTabClick(item.key);
  };

  return (
    <div className={`swg-wrap ${visible ? "swg-visible" : ""}`}>
      <div className="swg-hero">
        <div className="swg-hero-content">
          <h1 className="swg-hero-title">Welcome, <span>{userName}</span></h1>
          <p className="swg-hero-sub">Student Portal &mdash; {student.applicationID}</p>
        </div>
      </div>

      <div className="swg-cards">
        <div className="swg-status-card">
          <div className="swg-status-icon">
            <StatusIcon />
          </div>
          <div className="swg-status-body">
            <h3 className="swg-status-label">Admission: {statusCfg.label}</h3>
            <p className="swg-status-desc">
              {!isApproved
                ? "Syllabus, Time Table, Attendance, and Results are locked until approved."
                : "Your admission is approved. All features are available."}
            </p>
          </div>
        </div>

        {needsCategory && (
          <div className="swg-warning-card" onClick={() => onTabClick("info")}>
            <div className="swg-warning-icon">
              <HiOutlineExclamationTriangle />
            </div>
            <div className="swg-status-body">
              <h3 className="swg-status-label">Student Category Not Set</h3>
              <p className="swg-status-desc">Click to set your category in My Info.</p>
            </div>
          </div>
        )}

        {cards.map((item, i) => {
          const Icon = item.icon;
          const locked = item.locked && !isApproved;
          return (
            <div
              key={item.key}
              className={`swg-card ${locked ? "swg-card-locked" : ""}`}
              style={{ animationDelay: `${i * 100}ms` }}
              onClick={() => handleClick(item)}
            >
              <div className="swg-card-icon">
                {locked ? <HiOutlineLockClosed /> : <Icon />}
              </div>
              <div className="swg-card-body">
                <h3 className="swg-card-label">
                  {item.label}
                  {locked && <span className="swg-locked-badge">Locked</span>}
                </h3>
                <p className="swg-card-desc">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

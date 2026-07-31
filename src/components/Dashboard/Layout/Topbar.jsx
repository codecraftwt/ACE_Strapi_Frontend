import { useLocation } from "react-router-dom";
import {
  HiOutlineMagnifyingGlass,
  HiOutlineBars3,
  HiOutlineBell,
  HiOutlineArrowRightOnRectangle,
  HiOutlineChevronDown,
} from "react-icons/hi2";
import "./Topbar.css";

const pageTitles = {
  "/hod-dashboard": { title: "HOD Dashboard", description: "Manage your department" },
  "/student-dashboard": { title: "Student Dashboard", description: "Your academic portal" },
  "/dashboard": { title: "Dashboard", description: "Overview" },
  "/dashboard/profile": { title: "Profile", description: "Manage your profile" },
  "/dashboard/students": { title: "Enquiries", description: "Manage student enquiries" },
  "/dashboard/admissions": { title: "Student Management", description: "Manage admissions" },
  "/dashboard/notices": { title: "Notices", description: "Create & manage notices" },
  "/dashboard/department": { title: "Department", description: "Manage department profile" },
  "/dashboard/leaves": { title: "Leaves", description: "Manage leave requests" },
  "/dashboard/syllabus": { title: "Syllabus", description: "Manage syllabus" },
  "/dashboard/timetable": { title: "Time Table", description: "Manage timetables" },
  "/dashboard/faculty": { title: "Faculty", description: "Manage faculty members" },
  "/dashboard/attendance": { title: "Attendance", description: "Manage attendance" },
  "/dashboard/exams": { title: "Exams", description: "Manage exams" },
  "/dashboard/fee-structure": { title: "Fee Structure", description: "Manage fees" },
  "/dashboard/results": { title: "Results", description: "Manage results" },
  "/dashboard/schedule-exam": { title: "HallTicket Scheduler", description: "Schedule hall tickets" },
  "/dashboard/release-results": { title: "Release Results", description: "Publish results" },
  "/dashboard/career-applications": { title: "Career Applications", description: "Review applications" },
};

function getPageInfo(pathname) {
  if (pageTitles[pathname]) return pageTitles[pathname];

  for (const [prefix, info] of Object.entries(pageTitles)) {
    if (prefix !== "/" && pathname.startsWith(prefix)) {
      return info;
    }
  }

  const fallback = pathname.split("/").filter(Boolean).pop() || "Dashboard";
  return {
    title: fallback.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    description: "",
  };
}

function formatRole(role) {
  if (!role) return "Administrator";
  return role
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function Topbar({
  userName,
  photoUrl,
  onViewProfile,
  onViewNotifications,
  onLogout,
  studentExams,
  role,
  onOpenMobile,
}) {
  const location = useLocation();
  const examCount = studentExams?.length || 0;
  const { title, description } = getPageInfo(location.pathname);

  return (
    <header className="fd-topbar">
      <div className="fd-topbar-left">
        <button
          type="button"
          className="fd-topbar-menu-btn"
          onClick={onOpenMobile}
          aria-label="Open menu"
        >
          <HiOutlineBars3 />
        </button>

        <div className="fd-topbar-page-info">
          <h1 className="fd-topbar-page-title">{title}</h1>
          {description && (
            <p className="fd-topbar-page-desc">{description}</p>
          )}
        </div>
      </div>

      <div className="fd-topbar-right">
        {/* <button
          type="button"
          className="fd-topbar-icon-btn"
          aria-label="Search"
        >
          <HiOutlineMagnifyingGlass />
        </button> */}

        {studentExams !== undefined && (
          <button
            type="button"
            className="fd-topbar-icon-btn"
            onClick={onViewNotifications ?? onViewProfile}
            aria-label="Notifications"
          >
            <HiOutlineBell />
            {examCount > 0 && (
              <span className="fd-topbar-badge">{examCount}</span>
            )}
          </button>
        )}

        <button
          type="button"
          className="fd-topbar-profile"
          onClick={onViewProfile}
        >
          <div className="fd-topbar-avatar">
            {photoUrl ? (
              <img src={photoUrl} alt={userName} />
            ) : (
              <span>{userName?.charAt(0)?.toUpperCase() || "U"}</span>
            )}
          </div>
          <div className="fd-topbar-info">
            <strong>{userName || "Admin"}</strong>
            <span>
              {formatRole(role)}
              <HiOutlineChevronDown className="fd-topbar-arrow" />
            </span>
          </div>
        </button>

        <button
          type="button"
          className="fd-topbar-icon-btn"
          onClick={onLogout}
          aria-label="Logout"
        >
          <HiOutlineArrowRightOnRectangle />
        </button>
      </div>
    </header>
  );
}

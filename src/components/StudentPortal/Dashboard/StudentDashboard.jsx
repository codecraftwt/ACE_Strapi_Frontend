import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlineHome,
  HiOutlineSquares2X2,
  HiOutlineUser,
  HiOutlineBookOpen,
  HiOutlineCalendarDays,
  HiOutlineClipboardDocumentCheck,
  HiOutlineDocumentDuplicate,
  HiOutlineDocumentCheck,
  HiOutlineCurrencyRupee,
} from "react-icons/hi2";
import config from "../../../config";
import DashboardLayout from "../../Dashboard/Layout/DashboardLayout";
import StudentWelcome from "../Welcome/StudentWelcome";
import StudentInfo from "../Info/StudentInfo";
import StudentLocked from "../Locked/StudentLocked";
import StudentNotifications from "../Notifications/StudentNotifications";
import Syllabus from "../syllabus/Syllabus";
import TimeTable from "../timetable/TimeTable";
import StudentAttendance from "../attendance/StudentAttendance";
import StudentHallTicket from "../HallTicket/StudentHallTicket";
import StudentResults from "../Results/StudentResults";
import StudentFeePayment from "../FeePayment/StudentFeePayment";
import "../../Dashboard/Dashboard.css";
import "../StudentPortal.css";

const examsUrl = `${config.BASE_URL}/api/exams?populate=*`;

const tabs = [
  { key: "home", label: "Home", icon: HiOutlineHome, path: "/" },
  { key: "dashboard", label: "Dashboard", icon: HiOutlineSquares2X2 },
  { key: "info", label: "My Info", icon: HiOutlineUser },
  { key: "pay-fees", label: "Pay Fees", icon: HiOutlineCurrencyRupee },
  { key: "hallticket", label: "Hall Ticket", icon: HiOutlineDocumentCheck },
  { key: "syllabus", label: "Syllabus", icon: HiOutlineBookOpen },
  { key: "timetable", label: "Time Table", icon: HiOutlineCalendarDays },
  { key: "attendance", label: "Attendance", icon: HiOutlineClipboardDocumentCheck },
  { key: "results", label: "Results", icon: HiOutlineDocumentDuplicate },
];

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [collegeData, setCollegeData] = useState(null);
  const [logoUrl, setLogoUrl] = useState("");
  const [collegeAddress, setCollegeAddress] = useState("");
  const [studentExams, setStudentExams] = useState([]);
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const entry = performance.getEntriesByType("navigation")[0];
      if (entry?.type === "reload") {
        return sessionStorage.getItem("studentActiveTab") || "dashboard";
      }
    } catch {}
    return "dashboard";
  });

  useEffect(() => {
    const stored = localStorage.getItem("student");
    if (!stored) {
      navigate("/student-login");
      return;
    }
    const parsed = JSON.parse(stored);

    axios
      .get(`${config.BASE_URL}/api/students-admissions?filters[applicationID][$eq]=${encodeURIComponent(parsed.applicationID)}&populate[department]=true&populate[course]=true&populate[studentPhoto]=true`)
      .then((res) => {
        const fresh = res?.data?.data?.[0];
        if (fresh) {
          setStudent(fresh);
          localStorage.setItem("student", JSON.stringify(fresh));
        } else {
          setStudent(parsed);
        }
      })
      .catch(() => setStudent(parsed))
      .finally(() => setLoading(false));

    axios
      .get(`${config.BASE_URL}/api/Navbars?populate=*`)
      .then((res) => {
        const navData = res?.data?.data?.[0];
        if (navData) {
          const logo = res?.data?.data?.[0]?.logo?.url;
          if (logo) setLogoUrl(`${config.BASE_URL}${logo}`);
          setCollegeData({
            name: navData.collegeName || "",
            logo: logo ? `${config.BASE_URL}${logo}` : null,
          });
        }
      })
      .catch(() => {});

    axios
      .get(`${config.BASE_URL}/api/contact`)
      .then((res) => {
        const addr = res?.data?.data?.address;
        if (addr) setCollegeAddress(addr);
      })
      .catch(() => {});

    axios
      .get(examsUrl)
      .then((res) => {
        const exams = res?.data?.data || [];
        const studentDept = parsed.department?.documentId;
        const studentCourse = parsed.course?.documentId;
        const studentSem = parsed.Semester;
        const matched = exams.filter(
          (ex) =>
            ex.Examstatus === "Published" &&
            ex.department?.documentId === studentDept &&
            ex.course?.documentId === studentCourse &&
            ex.Semester === studentSem
        );
        setStudentExams(matched);
      })
      .catch(() => {});
  }, [navigate]);

  const handleTabClick = (key, path) => {
    if (path) {
      navigate(path);
      return;
    }
    setActiveTab(key);
    sessionStorage.setItem("studentActiveTab", key);
  };

  const handleLogout = () => {
    localStorage.removeItem("student");
    sessionStorage.removeItem("studentActiveTab");
    toast.success("Logged out.");
    navigate("/student-login");
  };

  if (loading) {
    return (
      <section className="fd-section">
        <div className="fd-loading">
          <div className="fd-spinner" />
          <p style={{ color: "var(--fd-text-secondary)", margin: 0 }}>Loading your dashboard...</p>
        </div>
      </section>
    );
  }

  if (!student) return null;

  const userName = student.fullName || "Student";
  const photoUrl = student.studentPhoto?.url
    ? `${config.BASE_URL}${student.studentPhoto.url}`
    : null;

  return (
    <DashboardLayout
      tabs={tabs}
      activeTab={activeTab}
      onTabClick={handleTabClick}
      onLogout={handleLogout}
      userName={userName}
      photoUrl={photoUrl}
      onViewProfile={() => handleTabClick("info")}
      onViewNotifications={() => handleTabClick("notifications")}
      role="Student"
      studentExams={studentExams}
    >
      {activeTab === "dashboard" && (
        <StudentWelcome student={student} onTabClick={handleTabClick} />
      )}

      {activeTab === "notifications" && (
        <StudentNotifications studentExams={studentExams} />
      )}

      {activeTab === "info" && (
        <StudentInfo
          student={student}
          logoUrl={logoUrl}
          collegeAddress={collegeAddress}
        />
      )}

      {activeTab === "pay-fees" && (
        <StudentFeePayment student={student} onRefresh={() => {
          const stored = localStorage.getItem("student");
          if (stored) setStudent(JSON.parse(stored));
        }} />
      )}

      {activeTab === "syllabus" && (
        <Syllabus student={student} />
      )}

      {activeTab === "timetable" && (
        <TimeTable student={student} />
      )}

      {activeTab === "attendance" && (
        <StudentAttendance />
      )}

      {activeTab === "hallticket" && (
        <StudentHallTicket student={student} />
      )}

      {activeTab === "results" && (
        <StudentResults student={student} />
      )}
    </DashboardLayout>
  );
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlineSquares2X2,
  HiOutlineUser,
  HiOutlineBookOpen,
  HiOutlineCalendarDays,
  HiOutlineClipboardDocumentCheck,
  HiOutlineDocumentDuplicate,
} from "react-icons/hi2";
import config from "../../config";
import Sidebar from "../Dashboard/Sidebar/Sidebar";
import StudentWelcome from "./StudentWelcome";
import StudentInfo from "./StudentInfo";
import StudentLocked from "./StudentLocked";
import Syllabus from "./syllabus/Syllabus";
import TimeTable from "./timetable/TimeTable";
import StudentAttendance from "./attendance/StudentAttendance";
import "../Dashboard/Dashboard.css";
import "./StudentPortal.css";

const tabs = [
  { key: "dashboard", label: "Dashboard", icon: HiOutlineSquares2X2 },
  { key: "info", label: "My Info", icon: HiOutlineUser },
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
  }, [navigate]);

  const handleTabClick = (key) => {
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
    <section className="fd-section">
      <Sidebar
        tabs={tabs}
        activeTab={activeTab}
        onTabClick={handleTabClick}
        userName={userName}
        photoUrl={photoUrl}
        onViewProfile={() => handleTabClick("info")}
        onLogout={handleLogout}
        collegeName={collegeData?.name}
        collegeLogoUrl={collegeData?.logo}
      />

      <div className="sp-content">
        {activeTab === "dashboard" && (
          <StudentWelcome student={student} onTabClick={handleTabClick} />
        )}

        {activeTab === "info" && (
          <StudentInfo
            student={student}
            logoUrl={logoUrl}
            collegeAddress={collegeAddress}
          />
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

        {activeTab === "results" && (
          <StudentLocked activeTab={activeTab} />
        )}
      </div>
    </section>
  );
}

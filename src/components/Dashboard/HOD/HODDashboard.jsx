import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlineSquares2X2,
  HiOutlineUserGroup,
  HiOutlineMegaphone,
  HiOutlineBuildingLibrary,
  HiOutlineCalendarDays,
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineClipboardDocumentCheck,
} from "react-icons/hi2";
import config from "../../../config";
import Sidebar from "../Sidebar/Sidebar";
import Profile from "../Profile/Profile";
import StudentEnquiry from "../StudentEnquiry/StudentEnquiry";
import NoticeManagement from "../NoticeManagement/NoticeManagement";
import DepartmentProfile from "../DepartmentProfile/DepartmentProfile";
import HODLeave from "../HODLeave/HODLeave";
import SyllabusManagement from "../SyllabusManagement/SyllabusManagement";
import TimeTableManagement from "../TimeTableManagement/TimeTableManagement";
import StudentAdmissions from "../StudentAdmissions/StudentAdmissions";
import FacultyManagement from "../FacultyManagement/FacultyManagement";
import AttendanceRegister from "../AttendanceManagement/AttendanceRegister";
import "./HODDashboard.css";

const tabs = [
  { key: "dashboard", label: "Dashboard", icon: HiOutlineSquares2X2 },
  { key: "students", label: "Students", icon: HiOutlineUserGroup },
  { key: "admissions", label: "Admissions", icon: HiOutlineAcademicCap },
  { key: "notices", label: "Notices", icon: HiOutlineMegaphone },
  { key: "department", label: "Department", icon: HiOutlineBuildingLibrary },
  { key: "leaves", label: "Leaves", icon: HiOutlineCalendarDays },
  { key: "syllabus", label: "Syllabus", icon: HiOutlineBookOpen },
  { key: "timetable", label: "Time Table", icon: HiOutlineCalendarDays },
  { key: "faculty", label: "Faculty", icon: HiOutlineUserGroup },
  { key: "attendance", label: "Attendance", icon: HiOutlineClipboardDocumentCheck },
];

export default function HODDashboard() {
  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [collegeData, setCollegeData] = useState(null);
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const entry = performance.getEntriesByType("navigation")[0];
      if (entry?.type === "reload") {
        return sessionStorage.getItem("hodActiveTab") || "dashboard";
      }
    } catch {}
    return "dashboard";
  });
  const navigate = useNavigate();

  useEffect(() => {
    const jwt = localStorage.getItem("jwt");
    if (!jwt) {
      navigate("/login");
      return;
    }
    initDashboard(jwt);
    fetchCollegeData(jwt);
  }, []);

  const fetchCollegeData = async (token) => {
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/Navbars?populate=*`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const navData = res?.data?.data?.[0];
      if (navData) {
        setCollegeData({
          name: navData.collegeName || "",
          logo: navData.Logo?.url ? `${config.BASE_URL}${navData.Logo.url}` : null,
        });
      }
    } catch (err) {
      console.error("College data fetch error:", err);
    }
  };

  const initDashboard = async (token) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (!user.email) {
        toast.error("User not found. Please login again.");
        navigate("/");
        return;
      }

      const facultyRes = await axios.get(
        `${config.BASE_URL}/api/faculties?populate=*&filters[Email][]=${user.email}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const facultyData = facultyRes?.data?.data?.[0];
      if (!facultyData) {
        toast.error("Faculty profile not found.");
        setLoading(false);
        return;
      }

      const designation =
        facultyData.designation?.toLowerCase().trim();

      if (designation !== "hod") {
        toast.error("Access denied. This panel is for HOD only.");
        navigate("/dashboard");
        return;
      }

      setFaculty(facultyData);
      localStorage.setItem("faculty", JSON.stringify(facultyData));
    } catch (err) {
      console.error("HOD Dashboard init error:", err);
      const status = err.response?.status;
      if (status === 401) {
        toast.error("Session expired. Please login again.");
        localStorage.removeItem("jwt");
        localStorage.removeItem("user");
        navigate("/login");
      } else if (status === 403) {
        toast.error("Permission denied. Contact admin.");
      } else {
        toast.error("Failed to load dashboard. Check console.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTabClick = (key) => {
    setActiveTab(key);
    sessionStorage.setItem("hodActiveTab", key);
  };

  const handleLogout = () => {
    localStorage.removeItem("jwt");
    localStorage.removeItem("user");
    localStorage.removeItem("faculty");
    localStorage.removeItem("role");
    toast.success("Logged out");
    navigate("/login");
  };

  const userName = faculty?.Name || "User";
  const photoUrl = faculty?.Profile_photo?.[0]?.url
    ? `${config.BASE_URL}${faculty.Profile_photo[0].url}`
    : null;

  if (loading) {
    return (
      <section className="fd-section">
        <div className="fd-loading">
          <div className="fd-spinner" />
          <p style={{ color: "var(--fd-text-secondary)", margin: 0 }}>Loading HOD dashboard...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="fd-section">
      <Sidebar
        tabs={tabs}
        activeTab={activeTab}
        onTabClick={handleTabClick}
        userName={userName}
        photoUrl={photoUrl}
        onViewProfile={() => setActiveTab("profile")}
        onLogout={handleLogout}
        collegeName={collegeData?.name}
        collegeLogoUrl={collegeData?.logo}
      />

      <div className="fd-content">
        {activeTab === "dashboard" && (
          <div className="fd-welcome">
            <div className="fd-welcome-card">
              <h1>Welcome back, <span>{userName}</span>!</h1>
              <p>HOD Panel — {faculty?.department?.deptName || "Department"}</p>
            </div>
          </div>
        )}

        {activeTab === "profile" && <Profile faculty={faculty} />}

        {activeTab === "students" && <StudentEnquiry faculty={faculty} />}

        {activeTab === "admissions" && <StudentAdmissions faculty={faculty} />}

        {activeTab === "notices" && <NoticeManagement faculty={faculty} />}

        {activeTab === "department" && <DepartmentProfile faculty={faculty} />}

        {activeTab === "leaves" && <HODLeave faculty={faculty} />}

        {activeTab === "syllabus" && <SyllabusManagement faculty={faculty} />}

        {activeTab === "timetable" && <TimeTableManagement faculty={faculty} />}

        {activeTab === "faculty" && <FacultyManagement faculty={faculty} />}

        {activeTab === "attendance" && <AttendanceRegister />}
      </div>
    </section>
  );
}
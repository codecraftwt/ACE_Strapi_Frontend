import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import Sidebar from "../Sidebar/Sidebar";
import { facultyTabs, hodTabs } from "../navigationTabs";
import config from "../../../config";
import "../Dashboard.css";

export default function FacultyLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [faculty, setFaculty] = useState(null);
  const [collegeData, setCollegeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const jwt = localStorage.getItem("jwt");
    if (!jwt) {
      navigate("/login");
      return;
    }
    initFaculty(jwt);
  }, []);

  const initFaculty = async (token) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (!user.email) {
        toast.error("User not found. Please login again.");
        navigate("/login");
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

      const desig = facultyData.designation?.toLowerCase().trim();
      if (desig === "hod") {
        if (!location.pathname.startsWith("/dashboard/exams")) {
          navigate("/hod-dashboard");
          return;
        }
      }

      setFaculty(facultyData);
      localStorage.setItem("faculty", JSON.stringify(facultyData));

      try {
        const navRes = await axios.get(
          `${config.BASE_URL}/api/Navbars?populate=*`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const navData = navRes?.data?.data?.[0];
        if (navData) {
          setCollegeData({
            name: navData.collegeName || "",
            logo: navData.Logo?.url
              ? `${config.BASE_URL}${navData.Logo.url}`
              : null,
          });
        }
      } catch {}
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        toast.error("Session expired. Please login again.");
        localStorage.removeItem("jwt");
        localStorage.removeItem("user");
        navigate("/login");
      } else if (status === 403) {
        toast.error("Permission denied. Contact admin.");
      } else {
        toast.error("Failed to load dashboard.");
      }
    } finally {
      setLoading(false);
    }
  };

  const rawDesig = faculty?.designation?.toLowerCase().trim();
  const isHOD = rawDesig === "hod";

  const handleTabClick = (key, path) => {
    setMobileOpen(false);
    if (isHOD) {
      if (key === "exams") {
        navigate("/dashboard/exams");
        return;
      }
      sessionStorage.setItem("hodActiveTab", key);
      navigate("/hod-dashboard");
      return;
    }
    if (path) {
      navigate(path);
    } else {
      navigate("/dashboard");
    }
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

  const tabs = isHOD ? hodTabs : facultyTabs;
  const hodActive = location.pathname.startsWith("/dashboard/exams") ? "exams" : "dashboard";

  if (loading) {
    return (
      <section className="fd-section">
        <div className="fd-loading">
          <div className="fd-spinner" />
          <p style={{ color: "var(--fd-text-secondary)", margin: 0 }}>
            Loading dashboard...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="fd-section">
      <Sidebar
        tabs={tabs}
        activeTab={isHOD ? hodActive : "dashboard"}
        onTabClick={handleTabClick}
        userName={userName}
        photoUrl={photoUrl}
        onViewProfile={() => {
          if (isHOD) {
            sessionStorage.setItem("hodActiveTab", "profile");
            navigate("/hod-dashboard");
          } else {
            navigate("/dashboard/profile");
          }
        }}
        onLogout={handleLogout}
        collegeName={collegeData?.name}
        collegeLogoUrl={collegeData?.logo}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="fd-content">
        <Outlet context={{ faculty, collegeData }} />
      </div>
    </section>
  );
}

import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import Sidebar from "../Sidebar/Sidebar";
import { facultyTabs } from "../navigationTabs";
import config from "../../../config";

export default function FacultyExamLayout() {
  const navigate = useNavigate();

  const [faculty, setFaculty] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("faculty") || "null");
    } catch {
      return null;
    }
  });

  const [collegeData, setCollegeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const initializeExamLayout = async () => {
      const jwt = localStorage.getItem("jwt");

      if (!jwt) {
        navigate("/login", { replace: true });
        return;
      }

      await initFaculty(jwt);
    };

    initializeExamLayout();
  }, [navigate]);

  const initFaculty = async (token) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const storedFaculty = JSON.parse(
        localStorage.getItem("faculty") || "{}"
      );

      if (!user?.email) {
        toast.error("User information was not found. Please log in again.");
        navigate("/login", { replace: true });
        return;
      }

      // Immediately use the existing profile so HOD routes can render.
      if (storedFaculty?.documentId) {
        setFaculty(storedFaculty);
      }

      const facultyRes = await axios.get(
        `${config.BASE_URL}/api/faculties`,
        {
          params: {
            populate: "*",
            "filters[Email][$eq]": user.email,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const facultyData = facultyRes?.data?.data?.[0];

      if (!facultyData?.documentId) {
        // Keep using stored profile when the API lookup fails.
        if (storedFaculty?.documentId) {
          setFaculty(storedFaculty);
        } else {
          toast.error("Faculty or HOD profile was not found.");
          navigate("/dashboard", { replace: true });
          return;
        }
      } else {
        setFaculty(facultyData);
        localStorage.setItem(
          "faculty",
          JSON.stringify(facultyData)
        );
      }

      try {
        const navRes = await axios.get(
          `${config.BASE_URL}/api/Navbars`,
          {
            params: {
              populate: "*",
            },
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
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
      } catch (navError) {
        console.error(
          "Failed to load college navigation data:",
          navError
        );
      }
    } catch (error) {
      console.error("FacultyExamLayout initialization failed:", error);

      const status = error.response?.status;

      if (status === 401) {
        toast.error("Your session has expired. Please log in again.");

        localStorage.removeItem("jwt");
        localStorage.removeItem("user");
        localStorage.removeItem("faculty");
        localStorage.removeItem("role");

        navigate("/login", { replace: true });
        return;
      }

      const storedFaculty = JSON.parse(
        localStorage.getItem("faculty") || "{}"
      );

      if (storedFaculty?.documentId) {
        setFaculty(storedFaculty);
        toast.error(
          "Could not refresh your profile. Showing the saved profile."
        );
      } else {
        toast.error("Unable to load the exam portal.");
        navigate("/dashboard", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTabClick = (key) => {
    setMobileOpen(false);

    if (key === "exams") {
      navigate("/dashboard/exams");
      return;
    }

    sessionStorage.setItem("facultyActiveTab", key);
    navigate("/dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("jwt");
    localStorage.removeItem("user");
    localStorage.removeItem("faculty");
    localStorage.removeItem("role");
    sessionStorage.removeItem("facultyActiveTab");

    toast.success("Logged out successfully.");
    navigate("/login", { replace: true });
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

          <p
            style={{
              color: "var(--fd-text-secondary)",
              margin: 0,
            }}
          >
            Loading exam portal...
          </p>
        </div>
      </section>
    );
  }

  if (!faculty?.documentId) {
    return (
      <section className="fd-section">
        <div className="fd-loading">
          <p>Faculty or HOD profile could not be loaded.</p>

          <button
            type="button"
            onClick={() =>
              navigate("/dashboard", { replace: true })
            }
          >
            Back to Dashboard
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="fd-section">
      <Sidebar
        tabs={facultyTabs}
        activeTab="exams"
        onTabClick={handleTabClick}
        userName={userName}
        photoUrl={photoUrl}
        onViewProfile={() => {
          sessionStorage.setItem(
            "facultyActiveTab",
            "profile"
          );

          navigate("/dashboard");
        }}
        onLogout={handleLogout}
        collegeName={collegeData?.name}
        collegeLogoUrl={collegeData?.logo}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="fd-content">
        <Outlet context={{ faculty }} />
      </div>
    </section>
  );
}
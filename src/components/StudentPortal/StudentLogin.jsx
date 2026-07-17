import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import {
  HiOutlineAcademicCap,
  HiOutlineIdentification,
  HiOutlineCalendarDays,
  HiOutlineArrowRightCircle,
} from "react-icons/hi2";
import config from "../../config";
import "./StudentPortal.css";

export default function StudentLogin() {
  const [applicationId, setApplicationId] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [loading, setLoading] = useState(false);
  const [collegeData, setCollegeData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("student");
    if (stored) {
      navigate("/student-dashboard", { replace: true });
      return;
    }

    axios
      .get(`${config.BASE_URL}/api/Navbars?populate=*`)
      .then((res) => {
        const navData = res?.data?.data?.[0];
        if (navData) {
          const logo = res?.data?.data?.[0]?.logo?.url;
          setCollegeData({
            name: navData.collegeName || "",
            logo: logo ? `${config.BASE_URL}${logo}` : null,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleLogin = async () => {
    if (!applicationId.trim()) {
      toast.error("Application ID is required.");
      return;
    }
    if (!dateOfBirth) {
      toast.error("Date of birth is required.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/students-admissions?filters[applicationID][$eq]=${encodeURIComponent(applicationId.trim())}&populate[department]=true&populate[course]=true&populate[studentPhoto]=true`
      );
      const student = res?.data?.data?.[0];

      if (!student) {
        toast.error("No application found with this ID.");
        return;
      }

      if (student.dateOfBirth !== dateOfBirth) {
        toast.error("Date of birth does not match our records.");
        return;
      }

      localStorage.setItem("student", JSON.stringify(student));
      toast.success(`Welcome, ${student.fullName}!`);
      navigate("/student-dashboard");
    } catch (err) {
      toast.error("Login failed. Please try again.");
      console.error("Student login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sp-login-page">
      <div className="sp-login-card">
        <div className="sp-login-header">
          <div className="sp-login-logo">
            {collegeData?.logo ? (
              <img src={collegeData.logo} alt={collegeData.name || "College"} />
            ) : (
              <span>{collegeData?.name?.charAt(0) || "C"}</span>
            )}
          </div>
          <h2>Student Portal</h2>
          <p>{collegeData?.name || "College Administration"}</p>
        </div>

        <div className="sp-login-divider" />

        <div className="sp-login-body">
          <div className="sp-login-field">
            <label htmlFor="sp-appid">
              <HiOutlineIdentification /> Application ID
            </label>
            <input
              id="sp-appid"
              type="text"
              placeholder="e.g. ACSID10001"
              value={applicationId}
              onChange={(e) => setApplicationId(e.target.value.toUpperCase())}
            />
          </div>

          <div className="sp-login-field">
            <label htmlFor="sp-dob">
              <HiOutlineCalendarDays /> Date of Birth
            </label>
            <input
              id="sp-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="sp-login-btn"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="sp-login-spinner" />
                Verifying...
              </>
            ) : (
              <>
                Login <HiOutlineArrowRightCircle />
              </>
            )}
          </button>
        </div>

        <div className="sp-login-footer">
          <p>
            Use the Application ID and Date of Birth you provided during
            admission registration.
          </p>
        </div>
      </div>
    </div>
  );
}

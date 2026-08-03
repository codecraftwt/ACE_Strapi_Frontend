import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { HiOutlineIdentification, HiOutlineCalendarDays } from "react-icons/hi2";
import config from "../../../config";
import { toAbsoluteUrl } from "../../../utils/media.js";
import "./StudentLogin.css";

export default function StudentLogin() {
  const [applicationId, setApplicationId] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [loading, setLoading] = useState(false);
  const [collegeData, setCollegeData] = useState(null);
  const [bgUrl, setBgUrl] = useState(null);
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
          const fullLogo = logo ? toAbsoluteUrl(logo) : null;
          setCollegeData({
            name: navData.collegeName || "",
            logo: fullLogo,
          });
          setBgUrl(fullLogo);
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
    <div className="sp-login-page" style={bgUrl ? { "--login-bg": `url(${bgUrl})` } : {}}>
      <div className="sp-login-card">

        <div className="heading">Student Portal</div>
        <p className="sp-login-subhead">{collegeData?.name || "College Administration"}</p>

        <form className="form" onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
          <div className="sp-login-field">
            <label htmlFor="sp-appid"><HiOutlineIdentification /> Application ID</label>
            <input
              id="sp-appid"
              type="text"
              placeholder="e.g. ACSID10001"
              value={applicationId}
              onChange={(e) => setApplicationId(e.target.value.toUpperCase())}
              required
            />
          </div>

          <div className="sp-login-field">
            <label htmlFor="sp-dob"><HiOutlineCalendarDays /> Date of Birth</label>
            <input
              id="sp-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              required
            />
          </div>

          {/* <span className="forgot-password"><a href="#">Forgot Application ID ?</a></span> */}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="sp-login-spinner" />
                Verifying...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>

      </div>
    </div>
  );
}

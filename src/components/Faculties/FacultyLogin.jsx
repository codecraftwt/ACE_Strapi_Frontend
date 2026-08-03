import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  HiOutlineEnvelope,
  HiOutlineLockClosed,
  HiOutlineAcademicCap,
  HiOutlineArrowRight,
  HiOutlineEye,
  HiOutlineEyeSlash,
} from "react-icons/hi2";
import config from "../../config";
import { toAbsoluteUrl } from "../../utils/media.js";
import "./FacultyLogin.css";

export default function FacultyLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [bgUrl, setBgUrl] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${config.BASE_URL}/api/Navbars?populate=*`)
      .then((res) => {
        const logo = res?.data?.data?.[0]?.logo?.url;
        if (logo) {
          setBgUrl(toAbsoluteUrl(logo));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post(`${config.BASE_URL}/api/auth/local`, {
        identifier: email,
        password,
      });
      localStorage.setItem("jwt", data.jwt);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("role", data.user.role?.name || "Authenticated");
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.error?.message || "";
      if (msg.includes("blocked")) {
        toast.error("Admin hasn't approved your account yet. Please wait for approval.");
      } else {
        toast.error("Invalid email or password");
      }
    } finally {
      setLoading(false);
    }
  };


   return (
  <section className="faculty-login-section" style={bgUrl ? { "--faculty-login-bg": `url(${bgUrl})` } : {}}>
    <div className="faculty-login-container">
      <motion.div
        className="faculty-login-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <div className="faculty-login-left">
          <div>
            <div className="faculty-login-brand-icon">
              <HiOutlineAcademicCap />
            </div>

            <h2>Faculty Portal</h2>
            <p>Official faculty login panel</p>
          </div>
        </div>

        <motion.div
          className="faculty-login-right"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.35 }}
        >
          <h3>Sign In</h3>
          <p className="faculty-login-subtitle">
            Use your registered faculty credentials.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="faculty-login-fields">
              <div className="faculty-login-field">
                <label htmlFor="fl-email">Email Address</label>
                <div className="faculty-login-input-box">
                  <HiOutlineEnvelope />
                  <input
                    id="fl-email"
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              <div className="faculty-login-field">
                <label htmlFor="fl-password">Password</label>
                <div className="faculty-login-input-box">
                  <HiOutlineLockClosed />
                  <input
                    id="fl-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="faculty-login-pw-toggle"
                    onClick={() => setShowPassword((p) => !p)}
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                  </button>
                </div>
              </div>
            </div>

            <motion.button
              className="faculty-login-btn"
              type="submit"
              disabled={loading}
              whileTap={!loading ? { scale: 0.99 } : {}}
            >
              {loading ? (
                <>
                  <span className="faculty-login-spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <HiOutlineArrowRight />
                </>
              )}
            </motion.button>
          </form>

          <p className="faculty-login-footer-text">
            New faculty member?{" "}
            <Link to="/faculty-register" className="faculty-login-link">
              Register here
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </div>
  </section>
);
}

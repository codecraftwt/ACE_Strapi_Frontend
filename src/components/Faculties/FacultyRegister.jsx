import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  HiOutlineUser,
  HiOutlineEnvelope,
  HiOutlineLockClosed,
  HiOutlinePhone,
  HiOutlineMapPin,
  HiOutlineAcademicCap,
  HiOutlineBriefcase,
  HiOutlinePhoto,
  HiOutlineCheckCircle,
  HiOutlineXMark,
  HiOutlineArrowRight,
  HiOutlineEye,
  HiOutlineEyeSlash,
} from "react-icons/hi2";
import config from "../../config";
import { toAbsoluteUrl } from "../../utils/media.js";
import "./FacultyRegister.css";

export default function FacultyRegister() {
  const [bgUrl, setBgUrl] = useState(null);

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

  const [form, setForm] = useState({
    email: "",
    password: "",
    Name: "",
    Address: "",
    Phone: "",
    qualification: "",
    Exprience: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePhoto(file);
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = ["email", "password", "Name", "Phone"];
    for (const field of required) {
      if (!form[field]) {
        toast.error("Please fill all required fields");
        return;
      }
    }
    setLoading(true);
    try {
      let profilePhotoId = null;
      if (profilePhoto) {
        const uploadForm = new FormData();
        uploadForm.append("files", profilePhoto);
        const { data: uploadRes } = await axios.post(
          `${config.BASE_URL}/api/upload`,
          uploadForm,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        profilePhotoId = uploadRes[0]?.id;
      }
      const payload = {
        username: form.Name.toLowerCase().replace(/\s+/g, ""),
        email: form.email,
        password: form.password,
        Name: form.Name,
        Address: form.Address,
        Phone: form.Phone,
        qualification: form.qualification,
        Exprience: form.Exprience ? Number(form.Exprience) : undefined,
      };
      if (profilePhotoId) {
        payload.Profile_photo = [profilePhotoId];
      }
      await axios.post(`${config.BASE_URL}/api/faculties/register`, payload);
      setSuccess(true);
    } catch (err) {
      toast.error(err.response?.data?.error?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <section className="faculty-register-section" style={bgUrl ? { "--faculty-register-bg": `url(${bgUrl})` } : {}}>
        <div className="faculty-register-bg-glow" />
        <div className="faculty-register-container">
          <motion.div
            className="faculty-register-success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <motion.div
              className="faculty-register-success-icon"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              <HiOutlineCheckCircle />
            </motion.div>
            <h2>Registration Successful!</h2>
            <p className="faculty-register-success-msg">
              You can login to your dashboard after admin approves you.
            </p>
            <div className="faculty-register-success-actions">
              <Link to="/login" className="faculty-register-success-btn">
                Go to Login
                <HiOutlineArrowRight />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="faculty-register-section" style={bgUrl ? { "--faculty-register-bg": `url(${bgUrl})` } : {}}>
      <div className="faculty-register-bg-glow" />
      <div className="faculty-register-container">
        <motion.div
          className="faculty-register-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          
          <h1>Faculty Registration</h1>
          <p>Create your faculty account to access the portal</p>
        </motion.div>

        <motion.form
          className="faculty-register-card"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <div className="faculty-register-grid">
            <div className="faculty-register-field">
              <label htmlFor="fr-name">
                Full Name <span className="faculty-register-required">*</span>
              </label>
              <div className="faculty-register-input-box">
                <HiOutlineUser />
                <input
                  id="fr-name"
                  name="Name"
                  type="text"
                  placeholder="John Doe"
                  value={form.Name}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="faculty-register-field">
              <label htmlFor="fr-email">
                Email <span className="faculty-register-required">*</span>
              </label>
              <div className="faculty-register-input-box">
                <HiOutlineEnvelope />
                <input
                  id="fr-email"
                  name="email"
                  type="email"
                  placeholder="john@college.edu"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="faculty-register-field">
              <label htmlFor="fr-password">
                Password <span className="faculty-register-required">*</span>
              </label>
              <div className="faculty-register-input-box">
                <HiOutlineLockClosed />
                <input
                  id="fr-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="faculty-register-pw-toggle"
                  onClick={() => setShowPassword((p) => !p)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                </button>
              </div>
            </div>

            <div className="faculty-register-field">
              <label htmlFor="fr-phone">
                Phone <span className="faculty-register-required">*</span>
              </label>
              <div className="faculty-register-input-box">
                <HiOutlinePhone />
                <input
                  id="fr-phone"
                  name="Phone"
                  type="tel"
                  placeholder="9876543210"
                  value={form.Phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="faculty-register-field">
              <label htmlFor="fr-qualification">Qualification</label>
              <div className="faculty-register-input-box">
                <HiOutlineAcademicCap />
                <input
                  id="fr-qualification"
                  name="qualification"
                  type="text"
                  placeholder="PhD in Computer Science"
                  value={form.qualification}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="faculty-register-field">
              <label htmlFor="fr-experience">Experience (Years)</label>
              <div className="faculty-register-input-box">
                <HiOutlineBriefcase />
                <input
                  id="fr-experience"
                  name="Exprience"
                  type="number"
                  placeholder="15"
                  min="0"
                  value={form.Exprience}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="faculty-register-field faculty-register-field-full">
              <label htmlFor="fr-address">Address</label>
              <div className="faculty-register-input-box faculty-register-textarea-box">
                <HiOutlineMapPin />
                <textarea
                  id="fr-address"
                  name="Address"
                  placeholder="123 College Street"
                  value={form.Address}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            </div>

            <div className="faculty-register-field faculty-register-field-full">
              <label>Profile Photo</label>
              <div className="faculty-register-photo-upload">
                {preview ? (
                  <div className="faculty-register-photo-preview">
                    <img src={preview} alt="Preview" />
                    <button
                      type="button"
                      className="faculty-register-photo-remove"
                      onClick={() => {
                        setProfilePhoto(null);
                        setPreview(null);
                      }}
                    >
                      <HiOutlineXMark />
                    </button>
                  </div>
                ) : (
                  <label className="faculty-register-photo-placeholder">
                    <HiOutlinePhoto />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      hidden
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          <motion.button
            className="faculty-register-submit"
            type="submit"
            disabled={loading}
            whileHover={!loading ? { scale: 1.01 } : {}}
            whileTap={!loading ? { scale: 0.99 } : {}}
          >
            {loading ? (
              <>
                <span className="faculty-register-spinner" />
                Registering...
              </>
            ) : (
              "Create Account"
            )}
          </motion.button>

          <p className="faculty-register-footer-text">
            Already have an account?{" "}
            <Link to="/login" className="faculty-register-link">
              Sign in
            </Link>
          </p>
        </motion.form>
      </div>
    </section>
  );
}

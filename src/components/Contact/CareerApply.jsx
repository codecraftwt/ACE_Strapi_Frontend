import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  HiOutlineCheckCircle,
  HiOutlineDocumentArrowUp,
  HiOutlineChevronDown,
  HiOutlineUser,
  HiOutlineAcademicCap,
  HiOutlineBriefcase,
  HiOutlineBuildingOffice,
  HiOutlineEnvelope,
  HiOutlineDevicePhoneMobile,
  HiOutlineMapPin,
} from "react-icons/hi2";
import config from "../../config";
import SectionHeading from "../SectionHeading/SectionHeading";
import "./CareerApply.css";

const APPLIED_POSTS = ["Professor", "Associate Professor", "Assistant Professor", "Other"];

export default function CareerApply() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeName, setResumeName] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    Qalification: "",
    appliedPost: "",
    department: "",
    email: "",
    mobile: "",
    address: "",
  });

  const [errors, setErrors] = useState({});
  const [openDropdown, setOpenDropdown] = useState(null);

  useEffect(() => {
    axios
      .get(`${config.BASE_URL}/api/departments?populate=*`)
      .then((res) => setDepartments(res.data.data))
      .catch(() => toast.error("Unable to load departments."));
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFile(file);
      setResumeName(file.name);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = "Full Name is required";
    if (!form.Qalification.trim()) errs.Qalification = "Qualification is required";
    if (!form.appliedPost) errs.appliedPost = "Please select an applied post";
    if (!form.department) errs.department = "Please select a department";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = "Invalid email address";
    if (!form.mobile.trim()) errs.mobile = "Mobile number is required";
    else if (!/^\d{10}$/.test(form.mobile.trim())) errs.mobile = "Enter valid 10-digit mobile number";
    if (!form.address.trim()) errs.address = "Address is required";
    if (!resumeFile) errs.resume = "Please upload your resume";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      let resumeId = null;
      if (resumeFile) {
        const fd = new FormData();
        fd.append("files", resumeFile);
        const { data: uploadRes } = await axios.post(
          `${config.BASE_URL}/api/upload`,
          fd,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        resumeId = uploadRes[0]?.id;
      }

      await axios.post(`${config.BASE_URL}/api/careers`, {
        data: {
          fullName: form.fullName.trim(),
          Qalification: form.Qalification.trim(),
          appliedPost: form.appliedPost,
          department: { connect: [form.department] },
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          address: form.address.trim(),
          Resume: resumeId ?? null,
        },
      });

      setSuccess(true);
      toast.success("Application submitted successfully!");
    } catch (err) {
      toast.error(err.response?.data?.error?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderDropdown = (name, icon, placeholder, options, valueKey, displayKey) => {
    const isOpen = openDropdown === name;
    const selected = options.find((o) => (valueKey ? o[valueKey] : o) === form[name]);
    const display = selected ? (displayKey ? selected[displayKey] : selected) : "";

    return (
      <div className="career-dropdown-wrapper">
        <div
          className={`career-input-box career-dropdown-trigger ${isOpen ? "is-open" : ""}`}
          onClick={() => setOpenDropdown(isOpen ? null : name)}
        >
          {icon}
          <span className={`career-dropdown-text ${form[name] ? "is-filled" : ""}`}>
            {display || placeholder}
          </span>
          <HiOutlineChevronDown className={`career-dropdown-arrow ${isOpen ? "is-open" : ""}`} />
        </div>
        {isOpen && (
          <>
            <div className="career-dropdown-overlay" onClick={() => setOpenDropdown(null)} />
            <div className="career-dropdown-menu">
              {options.map((opt) => {
                const val = valueKey ? opt[valueKey] : opt;
                const disp = displayKey ? opt[displayKey] : opt;
                return (
                  <div
                    key={val}
                    className={`career-dropdown-item ${form[name] === val ? "selected" : ""}`}
                    onClick={() => {
                      setForm((prev) => ({ ...prev, [name]: val }));
                      setOpenDropdown(null);
                      if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
                    }}
                  >
                    {disp}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  };

  if (success) {
    return (
      <section className="career-apply-section">
        <div className="container">
          <motion.div
            className="career-success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <motion.div
              className="career-success-icon"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              <HiOutlineCheckCircle />
            </motion.div>
            <h2>Application Submitted!</h2>
            <p>Thank you for applying. We will review your application and get back to you.</p>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="career-apply-section">
      <div className="container">
        <SectionHeading title="Career @ KITCoEK" subtitle="Submit your application for a teaching position" />
        <motion.div
          className="career-apply-layout"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <form className="career-form" onSubmit={handleSubmit} noValidate>
            <div className="career-form-header">
              <h3>Application Form</h3>
              <p>Fill in your details to apply</p>
            </div>

            <div className="career-form-grid">
              <div className="career-field">
                <label htmlFor="fullName">Full Name <span className="career-required">*</span></label>
                <div className="career-input-box">
                  <HiOutlineUser />
                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                {errors.fullName && <span className="career-field-error">{errors.fullName}</span>}
              </div>

              <div className="career-field">
                <label htmlFor="Qalification">Qualification <span className="career-required">*</span></label>
                <div className="career-input-box">
                  <HiOutlineAcademicCap />
                  <input
                    id="Qalification"
                    type="text"
                    name="Qalification"
                    value={form.Qalification}
                    onChange={handleChange}
                    placeholder="Enter your qualification"
                    required
                  />
                </div>
                {errors.Qalification && <span className="career-field-error">{errors.Qalification}</span>}
              </div>

              <div className="career-field">
                <label>Applied Post <span className="career-required">*</span></label>
                {renderDropdown("appliedPost", <HiOutlineBriefcase />, "Select applied post", APPLIED_POSTS)}
                {errors.appliedPost && <span className="career-field-error">{errors.appliedPost}</span>}
              </div>

              <div className="career-field">
                <label>Department <span className="career-required">*</span></label>
                {renderDropdown("department", <HiOutlineBuildingOffice />, "Select department", departments, "documentId", "deptName")}
                {errors.department && <span className="career-field-error">{errors.department}</span>}
              </div>

              <div className="career-field">
                <label htmlFor="email">Email <span className="career-required">*</span></label>
                <div className="career-input-box">
                  <HiOutlineEnvelope />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
                {errors.email && <span className="career-field-error">{errors.email}</span>}
              </div>

              <div className="career-field">
                <label htmlFor="mobile">Mobile <span className="career-required">*</span></label>
                <div className="career-input-box">
                  <HiOutlineDevicePhoneMobile />
                  <input
                    id="mobile"
                    type="text"
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="Enter 10-digit mobile number"
                    required
                  />
                </div>
                {errors.mobile && <span className="career-field-error">{errors.mobile}</span>}
              </div>

              <div className="career-field career-field-full">
                <label htmlFor="address">Address <span className="career-required">*</span></label>
                <div className="career-input-box career-textarea-box">
                  <HiOutlineMapPin />
                  <textarea
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter your address"
                    required
                    rows={3}
                  />
                </div>
                {errors.address && <span className="career-field-error">{errors.address}</span>}
              </div>

              <div className="career-field career-field-full">
                <label>Resume <span className="career-required">*</span></label>
                <div className="career-upload-area">
                  <input
                    type="file"
                    id="resume-upload"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeChange}
                    hidden
                  />
                  <label htmlFor="resume-upload" className="career-upload-label">
                    <HiOutlineDocumentArrowUp />
                    <span>{resumeName || "Upload Resume (PDF/DOC)"}</span>
                  </label>
                </div>
                {errors.resume && <span className="career-field-error">{errors.resume}</span>}
              </div>
            </div>

            <div className="career-form-footer">
              <button className="career-submit-btn" disabled={loading} type="submit">
                {loading ? (
                  <>
                    <span className="career-spinner" />
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}

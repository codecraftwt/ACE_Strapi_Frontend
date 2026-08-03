import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  HiOutlineCheckCircle,
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineUser,
  HiOutlineCalendarDays,
  HiOutlineMapPin,
  HiOutlinePhoto,
  HiOutlinePhone,
  HiOutlineEnvelope,
} from "react-icons/hi2";
import config from "../../../config";
import { getMediaUrl } from "../../../utils/media.js";
import SectionHeading from "../../SectionHeading/SectionHeading";
import AdmissionReceipt from "../AdmissionReceipt/AdmissionReceipt";
import "./AdmissionForm.css";

const GENDERS = ["Male", "Female", "Other"];

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const genApplicationId = () => {
  const r = String(Math.floor(10000 + Math.random() * 90000));
  return `ACSID${r}`;
};

export default function AdmissionForm() {
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [formLoading, setFormLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicationID, setApplicationID] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [collegeAddress, setCollegeAddress] = useState("");

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    Gender: "Male",
    address: "",
    department: "",
    course: "",
  });

  useEffect(() => {
    (async () => {
      try {
        const [deptRes, courseRes, navRes, contactRes] = await Promise.all([
          axios.get(`${config.BASE_URL}/api/departments?populate=*`),
          axios.get(`${config.BASE_URL}/api/courses?populate=department`),
          axios.get(`${config.BASE_URL}/api/Navbars?populate=*`),
          axios.get(`${config.BASE_URL}/api/contact`),
        ]);
        setDepartments(deptRes?.data?.data || []);
        setCourses(courseRes?.data?.data || []);
        const navLogo = getMediaUrl(navRes?.data?.data?.[0]?.logo);
        if (navLogo) setLogoUrl(navLogo);
        const contactData = contactRes?.data?.data;
        if (contactData?.address) setCollegeAddress(contactData.address);
      } catch {
        toast.error("Unable to load form data. Please refresh.");
      } finally {
        setFormLoading(false);
      }
    })();
  }, []);

  const computedFilteredCourses = useMemo(() => {
    if (!form.department) return [];
    return courses.filter(
      (c) => c.department && c.department.documentId === form.department
    );
  }, [form.department, courses]);

  useEffect(() => {
    setFilteredCourses(computedFilteredCourses);
    if (form.course && !computedFilteredCourses.find((c) => c.documentId === form.course)) {
      setForm((p) => ({ ...p, course: "" }));
    }
  }, [computedFilteredCourses, form.course]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Photo must be under 5MB.");
        return;
      }
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (!form.fullName.trim()) {
      toast.error("Full name is required.");
      return;
    }
    if (!/^[a-zA-Z\s]+$/.test(form.fullName.trim())) {
      toast.error("Full name must contain only letters and spaces.");
      return;
    }
    if (!form.email.trim()) {
      toast.error("Email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!form.phone.trim()) {
      toast.error("Phone number is required.");
      return;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }
    if (!form.dateOfBirth) {
      toast.error("Date of birth is required.");
      return;
    }
    if (form.dateOfBirth > todayStr()) {
      toast.error("Date of birth cannot be in the future.");
      return;
    }
    if (!form.Gender) {
      toast.error("Please select your gender.");
      return;
    }
    if (!form.address.trim()) {
      toast.error("Address is required.");
      return;
    }
    if (form.address.trim().length < 5 || form.address.trim().length > 150) {
      toast.error("Address must be between 5 and 150 characters.");
      return;
    }
    if (!form.department) {
      toast.error("Please select a department.");
      return;
    }
    if (!form.course) {
      toast.error("Please select a course.");
      return;
    }

    setLoading(true);
    try {
      const existing = await axios.get(
        `${config.BASE_URL}/api/students-admissions?filters[email][$eq]=${encodeURIComponent(form.email.trim())}`
      );
      if (existing?.data?.data?.length > 0) {
        toast.error("An application with this email already exists. Only one application per student is allowed.");
        setLoading(false);
        return;
      }

      let photoId = null;

      if (photoFile) {
        const uploadData = new FormData();
        uploadData.append("files", photoFile);
        const uploadRes = await axios.post(
          `${config.BASE_URL}/api/upload`,
          uploadData
        );
        photoId = uploadRes?.data?.[0]?.id;
      }

      const appId = genApplicationId();

      const payload = {
        data: {
          applicationID: appId,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          dateOfBirth: form.dateOfBirth,
          Gender: form.Gender,
          address: form.address.trim(),
          admissionStatus: "Pending",
          paymentStatus: "Pending",
          department: { connect: [form.department] },
          course: { connect: [form.course] },
        },
      };

      if (photoId) {
        payload.data.studentPhoto = photoId;
      }

      await axios.post(`${config.BASE_URL}/api/students-admissions`, payload);
      setApplicationID(appId);
      setSubmitted(true);
      toast.success("Application submitted successfully!");
    } catch (err) {
      const status = err.response?.status;
      const errorData = err.response?.data?.error;
      const errorMsg = errorData?.message;
      const errorDetails = errorData?.details;
      if (status === 403) {
        toast.error("Admissions are currently closed. Please try again later.");
      } else if (status === 400 && errorMsg) {
        const detail = errorDetails?.field || errorDetails?.key || "";
        toast.error(detail ? `${errorMsg} (${detail})` : errorMsg);
      } else if (errorMsg) {
        toast.error(errorMsg);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
      console.error("Admission submit error:", err.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    const deptName = departments.find((d) => d.documentId === form.department)?.deptName || "";
    const courseName = filteredCourses.find((c) => c.documentId === form.course)?.courseName || "";

    return (
      <section className="af-section">
        <div className="container">
          <motion.div
            className="af-success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="af-success-icon">
              <HiOutlineCheckCircle />
            </div>
            <h2>Application Submitted!</h2>
            <p>Thank you for applying. Your application has been received.</p>
            <div className="af-success-id">
              <span>Your Application ID</span>
              <strong>{applicationID}</strong>
            </div>
            <p className="af-success-note">
              Please save this ID for future reference. You can check your
              admission status by logging into the{" "}
              <Link to="/student-login" style={{ color: "#2563eb", fontWeight: 600 }}>
                Student Portal
              </Link>.
            </p>
            <div className="af-success-actions">
              <AdmissionReceipt
                applicationId={applicationID}
                name={form.fullName}
                email={form.email}
                phone={form.phone}
                dob={form.dateOfBirth}
                gender={form.Gender}
                address={form.address}
                department={deptName}
                course={courseName}
                logo={logoUrl}
                collegeAddress={collegeAddress}
              />
              <button
                type="button"
                className="af-btn af-btn-primary"
                onClick={() => {
                  setSubmitted(false);
                  setForm({
                    fullName: "",
                    email: "",
                    phone: "",
                    dateOfBirth: "",
                    Gender: "Male",
                    address: "",
                    department: "",
                    course: "",
                  });
                  setPhotoFile(null);
                  setPhotoPreview(null);
                }}
              >
                Submit Another Application
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="af-section">
      <div className="container">
        <SectionHeading
          title="Student Admission"
          subtitle="Fill in the details below to apply for admission"
        />

        <motion.div
          className="af-card"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="af-card-header">
            <HiOutlineAcademicCap />
            <div>
              <h3>Admission Registration</h3>
              <p>All fields marked with * are required</p>
            </div>
          </div>

          <div className="af-card-body">
            <div className="af-row">
              <div className="af-field">
                <label htmlFor="af-name">
                  <HiOutlineUser /> Full Name *
                </label>
                <input
                  id="af-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>
              <div className="af-field">
                <label htmlFor="af-dob">
                  <HiOutlineCalendarDays /> Date of Birth *
                </label>
                <input
                  id="af-dob"
                  type="date"
                  max={todayStr()}
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                />
              </div>
            </div>

            <div className="af-row">
              <div className="af-field">
                <label htmlFor="af-email">
                  <HiOutlineEnvelope /> Email *
                </label>
                <input
                  id="af-email"
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="af-field">
                <label htmlFor="af-phone">
                  <HiOutlinePhone /> Phone *
                </label>
                <input
                  id="af-phone"
                  type="tel"
                  placeholder="10-digit phone number"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
                />
              </div>
            </div>

            <div className="af-row">
              <div className="af-field">
                <label htmlFor="af-gender">Gender *</label>
                <select
                  id="af-gender"
                  value={form.Gender}
                  onChange={(e) => setForm({ ...form, Gender: e.target.value })}
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div className="af-field">
                <label htmlFor="af-dept">
                  <HiOutlineAcademicCap /> Department *
                </label>
                {formLoading ? (
                  <div className="af-skeleton" />
                ) : (
                  <select
                    id="af-dept"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                  >
                    <option value="">Select Department</option>
                    {departments.map((dept) => (
                      <option key={dept.documentId} value={dept.documentId}>
                        {dept.deptName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="af-field">
              <label htmlFor="af-course">
                <HiOutlineBookOpen /> Course *
              </label>
              {formLoading ? (
                <div className="af-skeleton" />
              ) : (
                <select
                  id="af-course"
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  disabled={!form.department}
                >
                  <option value="">
                    {form.department ? "Select Course" : "Select department first"}
                  </option>
                  {filteredCourses.map((course) => (
                    <option key={course.documentId} value={course.documentId}>
                      {course.courseName}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="af-field">
              <label htmlFor="af-address">
                <HiOutlineMapPin /> Address * (5-150 characters)
              </label>
              <textarea
                id="af-address"
                rows={2}
                placeholder="Enter your full address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
              <span className="af-char-count">{form.address.length}/150</span>
            </div>

            <div className="af-field">
              <label htmlFor="af-photo">
                <HiOutlinePhoto /> Student Photo (optional)
              </label>
              <input
                id="af-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
              />
              {photoPreview && (
                <div className="af-photo-preview">
                  <img src={photoPreview} alt="Preview" />
                </div>
              )}
            </div>
          </div>

          <div className="af-card-footer">
            <p className="af-disclaimer">
              By submitting this application, you confirm that all information
              provided is accurate.
            </p>
            <button
              type="button"
              className="af-btn af-btn-primary af-btn-lg"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="af-spinner" />
                  Submitting...
                </>
              ) : (
                "Submit Application"
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  HiOutlineUser,
  HiOutlinePhone,
  HiOutlineEnvelope,
  HiOutlineMapPin,
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClock,
} from "react-icons/hi2";
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaTwitter,
} from "react-icons/fa";
import config from "../../config";
import { Skeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import "./contact.css";

const socialIconMap = {
  facebook: FaFacebook,
  instagram: FaInstagram,
  linkedin: FaLinkedin,
  youtube: FaYoutube,
  twitter: FaTwitter,
};

export default function Contact() {
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [contactInfo, setContactInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  const selectedDepartment = watch("department");

  useEffect(() => {
    fetchDepartments();
    fetchCourses();
    fetchContactInfo();
  }, []);

  const fetchContactInfo = async () => {
    try {
      const res = await axios.get(`${config.BASE_URL}/api/contact`);
      setContactInfo(res.data.data);
    } catch {
      /* ignore */
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await axios.get(`${config.BASE_URL}/api/departments?populate=*`);
      setDepartments(res.data.data);
    } catch {
      toast.error("Unable to load departments.");
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await axios.get(`${config.BASE_URL}/api/courses?populate=department`);
      setCourses(res.data.data);
    } catch {
      toast.error("Unable to load courses.");
    }
  };

  useEffect(() => {
    if (departments.length || courses.length) {
      setFormLoading(false);
    }
  }, [departments, courses]);

  useEffect(() => {
    if (!selectedDepartment) {
      setFilteredCourses([]);
      return;
    }
    const filtered = courses.filter(
      (course) =>
        course.department &&
        course.department.documentId === selectedDepartment
    );
    setFilteredCourses(filtered);
  }, [selectedDepartment, courses]);

  const onSubmit = async (formData) => {
    try {
      setLoading(true);
      console.log("Selected Department Document ID:", formData.department);
      console.log("Selected Course Document ID:", formData.course);
      await axios.post(`${config.BASE_URL}/api/students`, {
        data: {
          Name: formData.Name,
          Address: formData.Address,
          Phone: formData.Phone,
          Email: formData.Email,
          message: formData.message,
          department: {
            connect: [formData.department],
          },
          course: {
            connect: [formData.course],
          },
        },
      });
      toast.success("Registration Submitted Successfully!");
      reset();
      setFilteredCourses([]);
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="contact-section" id="contact">
      <div className="contact-bg-glow" />
      <div className="container">
        <SectionHeading title="Contact Us" subtitle="Get in touch with our admissions team" />
        <motion.div
          className="contact-layout"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* ===== CONTACT INFO CARDS ===== */}
          {contactInfo && (
            <div className="contact-cards-row">
              <div className="contact-card">
                <div className="contact-card-icon">
                  <HiOutlineMapPin />
                </div>
                <div className="contact-card-text">
                  <h4>Address</h4>
                  {contactInfo.address.split("\n").map((line, i) => (
                    <span key={i}>{line}</span>
                  ))}
                </div>
              </div>

              <div className="contact-card">
                <div className="contact-card-icon">
                  <HiOutlinePhone />
                </div>
                <div className="contact-card-text">
                  <h4>Phone</h4>
                  <span>{contactInfo.phone}</span>
                </div>
              </div>

              <div className="contact-card">
                <div className="contact-card-icon">
                  <HiOutlineEnvelope />
                </div>
                <div className="contact-card-text">
                  <h4>Email</h4>
                  <span>{contactInfo.email}</span>
                </div>
              </div>

              <div className="contact-card">
                <div className="contact-card-icon">
                  <HiOutlineClock />
                </div>
                <div className="contact-card-text">
                  <h4>Office Hours</h4>
                  <span>{contactInfo.officeHours}</span>
                </div>
              </div>
            </div>
          )}

          {/* ===== MAP + FORM ROW ===== */}
          <div className="contact-bottom-row">
            {contactInfo && (
              <div className="contact-map-block">
                <div className="contact-map-container">
                  <iframe
                    title="College Location"
                    src={`https://www.google.com/maps?q=${contactInfo.latitude},${contactInfo.longitute}&z=15&output=embed`}
                    allowFullScreen
                    loading="lazy"
                    className="contact-map-iframe"
                  />
                </div>

                {contactInfo.socialLinks?.links?.length > 0 && (
                  <div className="contact-map-social">
                    <span>Follow Us</span>
                    <div className="contact-map-social-icons">
                      {contactInfo.socialLinks.links.map((link, i) => {
                        const Icon = socialIconMap[link.icon];
                        return Icon ? (
                          <a
                            key={i}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={link.platform}
                          >
                            <Icon />
                          </a>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <form className="contact-form" onSubmit={handleSubmit(onSubmit)}>
              <div className="contact-form-header">
                <h3>Registration Form</h3>
                <p>Fill in your details to get started</p>
              </div>

              <div className="contact-form-body">
                <div className="form-row">
                  <div className="input-group">
                    <label htmlFor="contact-name">Full Name</label>
                    <div className="input-box">
                      <HiOutlineUser />
                      <input
                        id="contact-name"
                        type="text"
                        placeholder="Enter your full name"
                        {...register("Name", {
                          required: "Name is required",
                          minLength: { value: 3, message: "Minimum 3 characters" },
                        })}
                      />
                    </div>
                    {errors.Name && <span className="field-error">{errors.Name.message}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="input-group">
                    <label htmlFor="contact-address">Address</label>
                    <div className="input-box">
                      <HiOutlineMapPin />
                      <input
                        id="contact-address"
                        type="text"
                        placeholder="Enter your address"
                        {...register("Address", { required: "Address is required" })}
                      />
                    </div>
                    {errors.Address && <span className="field-error">{errors.Address.message}</span>}
                  </div>
                </div>

                <div className="form-row form-row--split">
                  <div className="input-group">
                    <label htmlFor="contact-phone">Phone</label>
                    <div className="input-box">
                      <HiOutlinePhone />
                      <input
                        id="contact-phone"
                        type="tel"
                        placeholder="9876543210"
                        {...register("Phone", {
                          required: "Phone is required",
                          pattern: { value: /^[0-9]{10}$/, message: "Enter valid 10-digit phone number" },
                        })}
                      />
                    </div>
                    {errors.Phone && <span className="field-error">{errors.Phone.message}</span>}
                  </div>

                  <div className="input-group">
                    <label htmlFor="contact-email">Email</label>
                    <div className="input-box">
                      <HiOutlineEnvelope />
                      <input
                        id="contact-email"
                        type="email"
                        placeholder="abc@gmail.com"
                        {...register("Email", {
                          required: "Email is required",
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "Invalid email address",
                          },
                        })}
                      />
                    </div>
                    {errors.Email && <span className="field-error">{errors.Email.message}</span>}
                  </div>
                </div>

                <div className="form-row form-row--split">
                  <div className="input-group">
                    <label htmlFor="contact-dept">Department</label>
                    {formLoading ? (
                      <Skeleton style={{ height: 52, borderRadius: 12 }} />
                    ) : (
                      <div className="input-box input-box--select">
                        <HiOutlineAcademicCap />
                        <select
                          id="contact-dept"
                          {...register("department", { required: "Department is required" })}
                        >
                          <option value="">Select Department</option>
                          {departments.map((dept) => (
                            <option key={dept.documentId} value={dept.documentId}>
                              {dept.deptName}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {errors.department && <span className="field-error">{errors.department.message}</span>}
                  </div>

                  <div className="input-group">
                    <label htmlFor="contact-course">Course</label>
                    {formLoading ? (
                      <Skeleton style={{ height: 52, borderRadius: 12 }} />
                    ) : (
                      <div className="input-box input-box--select">
                        <HiOutlineBookOpen />
                        <select
                          id="contact-course"
                          {...register("course", { required: "Course is required" })}
                        >
                          <option value="">Select Course</option>
                          {filteredCourses.map((course) => (
                            <option key={course.documentId} value={course.documentId}>
                              {course.courseName}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {errors.course && <span className="field-error">{errors.course.message}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="input-group">
                    <label htmlFor="contact-message">Message</label>
                    <div className="input-box input-box--textarea">
                      <HiOutlineChatBubbleLeftRight />
                      <textarea
                        id="contact-message"
                        rows={4}
                        placeholder="Write your message..."
                        {...register("message")}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="contact-form-footer">
                <button className="submit-btn" disabled={loading} type="submit">
                  {loading ? (
                    <>
                      <span className="spinner" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Registration"
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

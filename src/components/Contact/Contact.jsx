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
  HiOutlineChatBubbleLeftRight,
} from "react-icons/hi2";
import config from "../../config";
import { Skeleton } from "../Loader/Loader";
import "./contact.css";

const socialColorMap = {
  facebook: "#1877f2",
  instagram: "#d62976",
  twitter: "#1da1f2",
  linkedin: "#0077b5",
  youtube: "#ff0000",
  tiktok: "#25f4ee",
  whatsapp: "green",
};

const InstagramIcon = () => (
  <svg className="socialSvg instagramSvg" viewBox="0 0 16 16">
    <path d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.917 3.917 0 0 0-1.417.923A3.927 3.927 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.916 3.916 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.926 3.926 0 0 0-.923-1.417A3.911 3.911 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0h.003zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599.28.28.453.546.598.92.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.47 2.47 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.478 2.478 0 0 1-.92-.598 2.48 2.48 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233 0-2.136.008-2.388.046-3.231.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92.28-.28.546-.453.92-.598.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045v.002zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92zm-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217zm0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334z" />
  </svg>
);

const TiktokIcon = () => (
  <svg className="socialSvg tiktokSvg largeIcon" viewBox="0 0 48 48">
    <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
      <path d="M38.0766847,15.8542954 C36.0693906,15.7935177 34.2504839,14.8341149 32.8791434,13.5466056 C32.1316475,12.8317108 31.540171,11.9694126 31.1415066,11.0151329 C30.7426093,10.0603874 30.5453728,9.03391952 30.5619062,8 L24.9731521,8 L24.9731521,28.8295196 C24.9731521,32.3434487 22.8773693,34.4182737 20.2765028,34.4182737 C19.6505623,34.4320127 19.0283477,34.3209362 18.4461858,34.0908659 C17.8640239,33.8612612 17.3337909,33.5175528 16.8862248,33.0797671 C16.4386588,32.6422142 16.0833071,32.1196657 15.8404292,31.5426268 C15.5977841,30.9658208 15.4727358,30.3459348 15.4727358,29.7202272 C15.4727358,29.0940539 15.5977841,28.4746337 15.8404292,27.8978277 C16.0833071,27.3207888 16.4386588,26.7980074 16.8862248,26.3604545 C17.3337909,25.9229017 17.8640239,25.5791933 18.4461858,25.3491229 C19.0283477,25.1192854 19.6505623,25.0084418 20.2765028,25.0219479 C20.7939283,25.0263724 21.3069293,25.1167239 21.794781,25.2902081 L21.794781,19.5985278 C21.2957518,19.4900128 20.7869423,19.436221 20.2765028,19.4380839 C18.2431278,19.4392483 16.2560928,20.0426009 14.5659604,21.1729264 C12.875828,22.303019 11.5587449,23.9090873 10.7814424,25.7878401 C10.003907,27.666593 9.80084889,29.7339663 10.1981162,31.7275214 C10.5953834,33.7217752 11.5748126,35.5530237 13.0129853,36.9904978 C14.4509252,38.4277391 16.2828722,39.4064696 18.277126,39.8028054 C20.2711469,40.1991413 22.3382874,39.9951517 24.2163416,39.2169177 C26.0948616,38.4384508 27.7002312,37.1209021 28.8296253,35.4300711 C29.9592522,33.7397058 30.5619062,31.7522051 30.5619062,29.7188301 L30.5619062,18.8324027 C32.7275484,20.3418321 35.3149087,21.0404263 38.0766847,21.0867664 L38.0766847,15.8542954 Z" fill="#FFFFFF" />
    </g>
  </svg>
);

const FacebookIcon = () => (
  <svg className="socialSvg tiktokSvg largeIcon" width="44px" height="44px" viewBox="0 0 45 35">
    <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
      <path d="M30.0793333,40 L30.0793333,27.608 L34.239,27.608 L34.8616667,22.7783333 L30.0793333,22.7783333 L30.0793333,19.695 C30.0793333,18.2966667 30.4676667,17.344 32.4726667,17.344 L35.0303333,17.3426667 L35.0303333,13.0233333 C34.5876667,12.9646667 33.0696667,12.833 31.3036667,12.833 C27.6163333,12.833 25.0923333,15.0836667 25.0923333,19.2166667 L25.0923333,22.7783333 L20.922,22.7783333 L20.922,27.608 L25.0923333,27.608 L25.0923333,40 L30.0793333,40 Z M9.766,40 C8.79033333,40 8,39.209 8,38.234 L8,9.766 C8,8.79033333 8.79033333,8 9.766,8 L38.2336667,8 C39.209,8 40,8.79033333 40,9.766 L40,38.234 C40,39.209 39.209,40 38.2336667,40 L9.766,40 Z" fill="#FFFFFF" />
    </g>
  </svg>
);

const WhatsappIcon = () => (
  <svg className="socialSvg whatsappSvg" viewBox="0 0 16 16">
    <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg className="socialSvg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const TwitterIcon = () => (
  <svg className="socialSvg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const YoutubeIcon = () => (
  <svg className="socialSvg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const containerVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  }),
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
  const selectedCourse = watch("course");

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

  const FloatingInput = ({ label, icon: Icon, register: reg, name, error, type = "text", placeholder = " " }) => (
    <div className="contact-floating-group">
      <input
        id={`contact-${name}`}
        type={type}
        placeholder={placeholder}
        className={error ? "input-error" : ""}
        {...reg}
      />
      <label htmlFor={`contact-${name}`} className="contact-floating-label">
        <Icon />
        {label}
      </label>
      {error && <span className="field-error">{error.message}</span>}
    </div>
  );

  const FloatingSelect = ({ label, icon: Icon, name, error, options, validation, loading: selLoading }) => {
    const currentVal = watch(name);

    return (
      <div className="contact-floating-group">
        {selLoading ? (
          <Skeleton style={{ height: 54, borderRadius: 12 }} />
        ) : (
          <>
            <select
              id={`contact-${name}`}
              className={error ? "input-error" : ""}
              {...register(name, validation)}
            >
              <option value=""></option>
              {options.map((opt) => (
                <option key={opt.documentId || opt.value} value={opt.documentId || opt.value}>
                  {opt.deptName || opt.courseName || opt.label}
                </option>
              ))}
            </select>
            <label htmlFor={`contact-${name}`} className={`contact-floating-label ${currentVal ? "floating-active" : ""}`}>
              <Icon />
              {label}
            </label>
            <div className="select-arrow" />
            {error && <span className="field-error">{error.message}</span>}
          </>
        )}
      </div>
    );
  };

  return (
    <section className="contact-section" id="contact">
      <div className="container">
        {/* ===== HERO ===== */}
        <motion.div
          className="contact-hero"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="contact-hero-shapes">
            <div className="contact-hero-shape contact-hero-shape--1" />
            <div className="contact-hero-shape contact-hero-shape--2" />
            <div className="contact-hero-shape contact-hero-shape--3" />
          </div>
          <div className="contact-hero-content">
            <div className="contact-hero-badge">
              <span className="contact-hero-badge-dot" />
              Contact Us
            </div>
            <h1>
              Get In Touch <span>With Us</span>
            </h1>
            <p>Connect with our admission team and get answers to your queries.</p>
           
          </div>
        </motion.div>

        {/* ===== INFO CARDS ===== */}
        {contactInfo && (
          <div className="contact-cards-row">
              {[
              { icon: "marker", title: "Address", content: contactInfo.address?.split("\n").map((l, i) => <span key={i}>{l}<br /></span>), delay: 0 },
              { icon: "phone", title: "Phone", content: contactInfo.phone, delay: 1 },
              { icon: "envelope", title: "Email", content: contactInfo.email, delay: 2 },
              { icon: "clock", title: "Office Hours", content: contactInfo.officeHours, delay: 3 },
            ].map((card, i) => (
              <motion.div
                key={card.title}
                className="contact-card"
                custom={card.delay}
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
              >
                <div className={`contact-card-icon contact-card-icon--${card.icon}`} />
                <h4>{card.title}</h4>
                <p>{card.content}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* ===== MAIN LAYOUT: MAP + FORM ===== */}
        <div className="contact-main">
          {/* LEFT: MAP */}
          {contactInfo && (
            <motion.div
              className="contact-map-wrapper"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="contact-map-container">
                <div className="contact-map-badge">
                  <span className="contact-map-badge-dot" />
                  Visit Our Campus
                </div>
                <iframe
                  title="College Location"
                  src={`https://www.google.com/maps?q=KIT+College+of+Engineering+Kolhapur&ll=${contactInfo.latitude},${contactInfo.longitute}&z=15&output=embed`}
                  allowFullScreen
                  loading="lazy"
                  className="contact-map-iframe"
                />
              </div>
              <div className="contact-map-overlay">
                <div className="contact-map-overlay-text">
                  <h3>KIT College of Engineering</h3>
                  <p>{contactInfo.address?.split("\n")[0]}</p>
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${contactInfo.latitude},${contactInfo.longitute}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-map-dir-btn"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Get Directions
                </a>
              </div>
            </motion.div>
          )}

          {/* RIGHT: FORM */}
          <motion.form
            className="contact-form"
            onSubmit={handleSubmit(onSubmit)}
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            <div className="contact-form-header">
              <h3>Registration Form</h3>
              <p>Fill in your details to get started</p>
            </div>

            <div className="contact-form-body">
              <FloatingInput
                label="Full Name"
                icon={HiOutlineUser}
                name="Name"
                register={register("Name", {
                  required: "Name is required",
                  minLength: { value: 3, message: "Minimum 3 characters" },
                })}
                error={errors.Name}
              />

              <FloatingInput
                label="Address"
                icon={HiOutlineMapPin}
                name="Address"
                register={register("Address", { required: "Address is required" })}
                error={errors.Address}
              />

              <div className="form-row--split">
                <FloatingInput
                  label="Phone"
                  icon={HiOutlinePhone}
                  name="Phone"
                  type="tel"
                  register={register("Phone", {
                    required: "Phone is required",
                    pattern: { value: /^[0-9]{10}$/, message: "Enter valid 10-digit phone number" },
                  })}
                  error={errors.Phone}
                />

                <FloatingInput
                  label="Email"
                  icon={HiOutlineEnvelope}
                  name="Email"
                  type="email"
                  register={register("Email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                  error={errors.Email}
                />
              </div>

              <div className="form-row--split">
                <FloatingSelect
                  label="Department"
                  icon={HiOutlineMapPin}
                  name="department"
                  error={errors.department}
                  options={departments}
                  validation={{ required: "Department is required" }}
                  loading={formLoading}
                />

                <FloatingSelect
                  label="Course"
                  icon={HiOutlineMapPin}
                  name="course"
                  error={errors.course}
                  options={filteredCourses}
                  validation={{ required: "Course is required" }}
                  loading={formLoading}
                />
              </div>

              <div className="contact-floating-group">
                <textarea
                  id="contact-message"
                  rows={4}
                  placeholder=" "
                  {...register("message")}
                />
                <label htmlFor="contact-message" className="contact-floating-label">
                  <HiOutlineChatBubbleLeftRight />
                  Message
                </label>
              </div>
            </div>

            <div className="contact-form-footer">
              <button className="submit-btn" disabled={loading} type="submit">
                <span className="submit-btn-content">
                  {loading ? (
                    <>
                      <span className="spinner" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Registration
                      <span className="submit-btn-arrow">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12" />
                          <polyline points="12 5 19 12 12 19" />
                        </svg>
                      </span>
                    </>
                  )}
                </span>
              </button>
            </div>
          </motion.form>
        </div>

        {/* ===== SOCIAL SECTION ===== */}
        {contactInfo?.socialLinks?.links?.length > 0 && (
          <motion.div
            className="contact-social-section"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <span>Follow Us</span>
            <div className="contact-map-social-icons">
              {contactInfo.socialLinks.links.map((link, i) => (
                <a
                  key={i}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.platform || link.icon}
                  className="socialContainer"
                  style={{ "--social-hover": socialColorMap[link.icon.toLowerCase()] || "#333" }}
                >
                  {link.icon.toLowerCase() === "instagram" && <InstagramIcon />}
                  {link.icon.toLowerCase() === "facebook" && <FacebookIcon />}
                  {link.icon.toLowerCase() === "tiktok" && <TiktokIcon />}
                  {link.icon.toLowerCase() === "whatsapp" && <WhatsappIcon />}
                  {link.icon.toLowerCase() === "linkedin" && <LinkedInIcon />}
                  {link.icon.toLowerCase() === "twitter" && <TwitterIcon />}
                  {link.icon.toLowerCase() === "youtube" && <YoutubeIcon />}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

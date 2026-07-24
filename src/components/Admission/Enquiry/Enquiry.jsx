import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import AdmissionForm from "../AdmissionForm/AdmissionForm";
import "./Enquiry.css";

const ease = [0.22, 1, 0.36, 1];

const formIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const contactIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const mailIcon = (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const phoneIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const userIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);

const filterIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

const infoIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
  </svg>
);

/* ─── Contact Card ─── */
function ContactCard({ faculty, index }) {
  const phones = faculty.mobile?.split(/[,/]/).map((p) => p.trim()).filter(Boolean) || [];
  const primaryPhone = phones[0];

  return (
    <motion.div
      className="eq-contact"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: index * 0.06, ease }}
      whileHover={{ y: -6, scale: 1.02 }}
    >
      <div className="eq-contact-avatar">{userIcon}</div>
      <h4 className="eq-contact-name">{faculty.name}</h4>
      <span className="eq-contact-desig">{faculty.designation}</span>
      <div className="eq-contact-phones">
        {phones.map((p) => (
          <a key={p} href={`tel:${p}`} className="eq-contact-phone">
            {phoneIcon} {p}
          </a>
        ))}
      </div>
      {primaryPhone && (
        <a href={`tel:${primaryPhone}`} className="eq-contact-call">
          {phoneIcon} Call Now
        </a>
      )}
    </motion.div>
  );
}

export default function Enquiry() {
  const [activeTab, setActiveTab] = useState("form");
  const [contactData, setContactData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deptFilter, setDeptFilter] = useState("all");

  useEffect(() => {
    const url = `${config.BASE_URL}/api/admission?populate[contactInfo][populate][contacts][populate]=*`;
    fetch(url)
      .then((r) => { if (!r.ok) throw new Error("Failed to load"); return r.json(); })
      .then((d) => setContactData(d.data?.contactInfo))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const contacts = contactData?.contacts || [];
  const filteredContacts = deptFilter === "all"
    ? contacts
    : contacts.filter((c) => c.department === deptFilter);

  return (
    <motion.div
      className="eq"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* ═══ HERO ═══ */}
      <div className="eq-hero">
        <div className="eq-hero-bg">
          <div className="eq-shape eq-shape-1" />
          <div className="eq-shape eq-shape-2" />
          <div className="eq-shape eq-shape-3" />
          <div className="eq-grid" />
        </div>
        <div className="eq-hero-inner">
          <motion.div
            className="eq-hero-icon"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease }}
          >
            {mailIcon}
          </motion.div>
          <motion.h1
            className="eq-hero-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease }}
          >
            Admission Enquiry
          </motion.h1>
          <motion.div
            className="eq-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
          />
          <motion.p
            className="eq-hero-sub"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease }}
          >
            Apply for admission or reach out to our team for guidance and inquiries.
          </motion.p>
        </div>

        <motion.div className="eq-hero-float eq-hero-float-1" animate={{ y: [0, -8, 0], rotate: [0, 3, -3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </motion.div>
        <motion.div className="eq-hero-float eq-hero-float-2" animate={{ y: [0, 10, 0], rotate: [0, -4, 4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72" />
          </svg>
        </motion.div>
      </div>

      {/* ═══ BODY ═══ */}
      <div className="eq-body">
        <div className="eq-container">

          {/* Tabs */}
          <motion.div
            className="eq-tabs-bar"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease }}
          >
            <button
              className={`eq-pill ${activeTab === "form" ? "eq-pill-active" : ""}`}
              onClick={() => setActiveTab("form")}
            >
              {formIcon} Admission Form
            </button>
            <button
              className={`eq-pill ${activeTab === "contact" ? "eq-pill-active" : ""}`}
              onClick={() => setActiveTab("contact")}
            >
              {contactIcon} Contact Directory
            </button>
          </motion.div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === "form" && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35, ease }}
              >
                <div className="eq-form-section">
                  <AdmissionForm />
                </div>
              </motion.div>
            )}

            {activeTab === "contact" && (
              <motion.div
                key="contact"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35, ease }}
              >
                {loading && (
                  <div className="eq-loading">
                    <div className="eq-loading-spinner" />
                    <span>Loading contact directory...</span>
                  </div>
                )}
                {error && <div className="eq-error">{error}</div>}

                {!loading && !error && (
                  <div className="eq-contact-section">
                    <div className="eq-container">
                      <motion.span
                        className="eq-section-tag"
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, ease }}
                      >
                        CONTACT
                      </motion.span>
                      <motion.h2
                        className="eq-section-title"
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, delay: 0.05, ease }}
                      >
                        Admission Contact Directory
                      </motion.h2>
                      <motion.p
                        className="eq-section-sub"
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: 0.1, ease }}
                      >
                        Reach out for all admission-related inquiries between 9:30 AM to 5:00 PM.
                      </motion.p>

                      {/* Dept Filter */}
                      {contacts.length > 0 && (
                        <motion.div
                          className="eq-dept-filter"
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.4, delay: 0.12, ease }}
                        >
                          <label className="eq-dept-filter-label" htmlFor="eq-dept-filter">
                            {filterIcon} Filter by Department
                          </label>
                          <select
                            id="eq-dept-filter"
                            className="eq-dept-filter-select"
                            value={deptFilter}
                            onChange={(e) => setDeptFilter(e.target.value)}
                          >
                            <option value="all">All Departments</option>
                            {contacts.map((c) => (
                              <option key={c.id} value={c.department}>{c.department}</option>
                            ))}
                          </select>
                        </motion.div>
                      )}

                      {/* Department Groups */}
                      {filteredContacts.map((dept, di) => {
                        const isGeneral = dept.department?.toLowerCase().includes("general");
                        return (
                          <motion.div
                            key={dept.id}
                            className="eq-contact-group"
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: di * 0.04, ease }}
                          >
                            <div className={`eq-contact-group-header ${isGeneral ? "eq-contact-group-highlight" : ""}`}>
                              {isGeneral && (
                                <div className="eq-general-icon-wrap">{infoIcon}</div>
                              )}
                              {!isGeneral && (
                                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--eq-orange)", flexShrink: 0 }} />
                              )}
                              <h4 className="eq-contact-group-name">{dept.department}</h4>
                              <span className="eq-contact-group-count">{dept.faculties.length}</span>
                            </div>
                            <div className="eq-contact-group-grid">
                              {dept.faculties.map((f, i) => (
                                <ContactCard key={f.id} faculty={f} index={i} />
                              ))}
                            </div>
                          </motion.div>
                        );
                      })}

                      {!loading && contacts.length === 0 && (
                        <p style={{ color: "var(--eq-muted)", textAlign: "center", padding: "40px 0" }}>
                          No contact information available.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

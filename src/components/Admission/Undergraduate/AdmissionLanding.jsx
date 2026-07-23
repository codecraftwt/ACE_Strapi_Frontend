import { useState } from "react";
import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

const gradCap = (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
    <path d="M6 12v5c3 3 9 3 12 0v-5" />
  </svg>
);

const arrow = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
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

const totalDocs = (yr) =>
  (yr.tabs || []).reduce((s, t) => s + (t.documents?.length || 0), 0);

/* ─── Contact Card ─── */
function ContactCard({ faculty, index }) {
  const phones = faculty.mobile?.split(/[,/]/).map((p) => p.trim()).filter(Boolean) || [];
  const primaryPhone = phones[0];

  return (
    <motion.div
      className="ug-contact"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: index * 0.08, ease }}
      whileHover={{ y: -4, boxShadow: "0 8px 30px rgba(0,0,0,0.08)" }}
    >
      <div className="ug-contact-avatar">{userIcon}</div>
      <h4 className="ug-contact-name">{faculty.name}</h4>
      <span className="ug-contact-desig">{faculty.designation}</span>
      <div className="ug-contact-phones">
        {phones.map((p) => (
          <a key={p} href={`tel:${p}`} className="ug-contact-phone">
            {phoneIcon} {p}
          </a>
        ))}
      </div>
      {primaryPhone && (
        <a href={`tel:${primaryPhone}`} className="ug-contact-call">
          {phoneIcon} Call Now
        </a>
      )}
    </motion.div>
  );
}

export default function AdmissionLanding({ academicYears, instituteCode, contactInfo, onExplore }) {
  const contacts = contactInfo?.contacts || [];
  const generalQuery = contacts.find((c) => c.department?.toLowerCase().includes("general"));
  const courses = instituteCode?.courses || [];
  const [deptFilter, setDeptFilter] = useState("all");

  const filteredContacts = deptFilter === "all"
    ? contacts
    : contacts.filter((c) => c.department === deptFilter);

  return (
    <motion.div
      className="ug-landing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease }}
    >
      {/* ═══ HERO ═══ */}
      <div className="ug-landing-hero">
        <div className="ug-landing-hero-bg">
          <div className="ug-landing-shape ug-landing-shape-1" />
          <div className="ug-landing-shape ug-landing-shape-2" />
          <div className="ug-landing-shape ug-landing-shape-3" />
          <div className="ug-landing-grid" />
        </div>
        <div className="ug-landing-hero-inner">
          <motion.div
            className="ug-landing-hero-icon"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease }}
          >
            {gradCap}
          </motion.div>
          <motion.h1
            className="ug-landing-hero-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease }}
          >
            Undergraduate Admissions
          </motion.h1>
          <motion.p
            className="ug-landing-hero-sub"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease }}
          >
            Select an admission session to view documents, course details, and
            get in touch with our admission team.
          </motion.p>
          {instituteCode && (
            <motion.div
              className="ug-landing-hero-code"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3, ease }}
            >
              <span>Institute Code</span>
              <strong>{instituteCode.code}</strong>
            </motion.div>
          )}
        </div>
      </div>

      {/* ═══ YEAR CARDS ═══ */}
      <div className="ug-landing-body">
        <div className="ug-landing-container">
          <motion.span
            className="ug-section-tag"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease }}
          >
            SELECT SESSION
          </motion.span>
          <motion.h2
            className="ug-landing-section-title"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.05, ease }}
          >
            Choose Admission Year
          </motion.h2>

          <div className="ug-year-cards">
            {academicYears.map((yr, i) => {
              const docs = totalDocs(yr);
              const isLatest = i === 0;
              return (
                <motion.div
                  key={yr.id}
                  className={`ug-year-card ${isLatest ? "ug-year-card-latest" : ""}`}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1, ease }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onExplore(yr)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && onExplore(yr)}
                >
                  {isLatest && <div className="ug-year-card-badge">Current Session</div>}
                  <div className="ug-year-card-icon">{gradCap}</div>
                  <div className="ug-year-card-year">
                    <span>{yr.year.split("-")[0]}</span>
                    <span className="ug-year-card-dash">-</span>
                    <span>{yr.year.split("-")[1]}</span>
                  </div>
                  <div className="ug-year-card-meta">
                    <span>{docs} Document{docs !== 1 ? "s" : ""}</span>
                    <span>{(yr.tabs || []).length} Tab{(yr.tabs || []).length !== 1 ? "s" : ""}</span>
                  </div>
                  <button className="ug-year-card-btn" tabIndex={-1}>
                    Explore Admission {arrow}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═══ COURSES TABLE ═══ */}
      {courses.length > 0 && (
        <div className="ug-landing-section" id="ug-courses">
          <div className="ug-landing-container">
            <motion.span
              className="ug-section-tag"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease }}
            >
              COURSES
            </motion.span>
            <motion.h2
              className="ug-landing-section-title"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.05, ease }}
            >
              Courses We Offer
            </motion.h2>

            <motion.div
              className="ug-course-summary"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.1, ease }}
            >
              <div className="ug-course-summary-item">
                <span className="ug-course-summary-num">{courses.length}</span>
                <span className="ug-course-summary-label">Programs</span>
              </div>
              <div className="ug-course-summary-div" />
              <div className="ug-course-summary-item">
                <span className="ug-course-summary-num">
                  {courses.reduce((s, c) => s + c.generalIntake, 0)}
                </span>
                <span className="ug-course-summary-label">General Intake</span>
              </div>
              <div className="ug-course-summary-div" />
              <div className="ug-course-summary-item">
                <span className="ug-course-summary-num">
                  {courses.reduce((s, c) => s + c.tfwsIntake, 0)}
                </span>
                <span className="ug-course-summary-label">TFWS Intake</span>
              </div>
            </motion.div>

            <motion.div
              className="ug-course-table-wrap"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15, ease }}
            >
              <table className="ug-course-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Course Name</th>
                    <th>Duration</th>
                    <th>Eligibility</th>
                    <th>General Intake</th>
                    <th>Choice Code</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((c, i) => (
                    <tr key={c.id}>
                      <td className="ug-ct-num">{i + 1}</td>
                      <td>
                        <div className="ug-ct-name">{c.courseName}</div>
                        <div className="ug-ct-desc">{c.courseDescription}</div>
                      </td>
                      <td className="ug-ct-center">4 Years</td>
                      <td className="ug-ct-center">12th PCM</td>
                      <td className="ug-ct-center">
                        <span className="ug-ct-intake">{c.generalIntake}</span>
                      </td>
                      <td><code className="ug-ct-code">{c.generalCode}</code></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={4} className="ug-ct-footer-label">Total</td>
                    <td className="ug-ct-center">
                      <span className="ug-ct-intake ug-ct-intake-total">
                        {courses.reduce((s, c) => s + c.generalIntake, 0)}
                      </span>
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </motion.div>
          </div>
        </div>
      )}

      {/* ═══ CONTACT ═══ */}
      {contacts.length > 0 && (
        <div className="ug-landing-section ug-landing-section-alt">
          <div className="ug-landing-container">
            <motion.span
              className="ug-section-tag"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease }}
            >
              CONTACT
            </motion.span>
            <motion.h2
              className="ug-landing-section-title"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.05, ease }}
            >
              Admission Contact Directory
            </motion.h2>
            <motion.p
              className="ug-landing-section-sub"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1, ease }}
            >
              Reach out for all admission-related inquiries between 9:30 AM to 5:00 PM.
            </motion.p>

            {/* ─── Department Filter ─── */}
            <motion.div
              className="ug-dept-filter"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.12, ease }}
            >
              <label className="ug-dept-filter-label" htmlFor="dept-filter">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                Filter by Department
              </label>
              <select
                id="dept-filter"
                className="ug-dept-filter-select"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
              >
                <option value="all">All Departments</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.department}>{c.department}</option>
                ))}
              </select>
            </motion.div>

            {/* Department groups */}
            {filteredContacts.map((dept, di) => {
              const isGeneral = dept.department?.toLowerCase().includes("general");
              return (
                <motion.div
                  key={dept.id}
                  className="ug-contact-group"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: di * 0.04, ease }}
                >
                  <div className={`ug-contact-group-header ${isGeneral ? "ug-contact-group-highlight" : ""}`}>
                    {isGeneral && (
                      <div className="ug-general-icon-wrap">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
                        </svg>
                      </div>
                    )}
                    {!isGeneral && <div className="ug-dept-dot" />}
                    <h4 className="ug-contact-group-name">{dept.department}</h4>
                    <span className="ug-contact-group-count">{dept.faculties.length}</span>
                  </div>
                  <div className="ug-contact-group-grid">
                    {dept.faculties.map((f, i) => (
                      <ContactCard key={f.id} faculty={f} index={i} />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

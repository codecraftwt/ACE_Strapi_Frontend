import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import "./AdmissionLanding.css";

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

/* ─── Animated Counter ─── */
function AnimatedCounter({ target, duration = 1.6 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = Math.max(1, Math.ceil(target / (duration * 60)));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return <span ref={ref}>{count}</span>;
}

/* ─── Contact Card ─── */
function ContactCard({ faculty, index }) {
  const phones = faculty.mobile?.split(/[,/]/).map((p) => p.trim()).filter(Boolean) || [];
  const primaryPhone = phones[0];

  return (
    <motion.div
      className="ug-contact ug-contact-glass"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: index * 0.08, ease }}
      whileHover={{ y: -6, scale: 1.02 }}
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

/* ─── SVG Icons ─── */
const clockIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
  </svg>
);

const bookIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);

const shieldIcon = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const checkIcon = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const usersIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const starIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const sparkIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <path d="M13 2L3 14h9l-1 10 10-12h-9l1-10z" />
  </svg>
);

const targetIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

export default function AdmissionLanding({ academicYears, instituteCode, contactInfo, onExplore }) {
  const contacts = contactInfo?.contacts || [];
  const courses = instituteCode?.courses || [];
  const [deptFilter, setDeptFilter] = useState("all");

  const filteredContacts = deptFilter === "all"
    ? contacts
    : contacts.filter((c) => c.department === deptFilter);

  const totalPrograms = courses.length;
  const totalGeneral = courses.reduce((s, c) => s + c.generalIntake, 0);
  const totalTFWS = courses.reduce((s, c) => s + c.tfwsIntake, 0);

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
          <motion.div
            className="ug-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
          />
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
        <motion.div
          className="ug-hero-float ug-hero-float-1"
          animate={{ y: [0, -8, 0], rotate: [0, 3, -3, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </motion.div>
        <motion.div
          className="ug-hero-float ug-hero-float-2"
          animate={{ y: [0, 10, 0], rotate: [0, -4, 4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </motion.div>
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
                  <div className="ug-year-card-shimmer" />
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

      {/* ═══ STAT COUNTERS ═══ */}
      {courses.length > 0 && (
        <div className="ug-landing-section ug-landing-section-alt" id="ug-stats">
          <div className="ug-landing-container">
            <motion.div
              className="ug-stats-row"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease }}
            >
              <div className="ug-stat-card">
                <div className="ug-stat-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                  </svg>
                </div>
                <span className="ug-stat-num"><AnimatedCounter target={totalPrograms} /></span>
                <span className="ug-stat-label">Programs</span>
              </div>
              <div className="ug-stat-divider" />
              <div className="ug-stat-card">
                <div className="ug-stat-icon ug-stat-icon-orange">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <span className="ug-stat-num"><AnimatedCounter target={totalGeneral} /></span>
                <span className="ug-stat-label">General Intake</span>
              </div>
              <div className="ug-stat-divider" />
              <div className="ug-stat-card">
                <div className="ug-stat-icon ug-stat-icon-gold">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>
                <span className="ug-stat-num"><AnimatedCounter target={totalTFWS} /></span>
                <span className="ug-stat-label">TFWS Intake</span>
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* ═══ COURSES ═══ */}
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
              PROGRAMS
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
            <motion.p
              className="ug-landing-section-sub"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1, ease }}
            >
              B.Tech programs with specialization tracks available at the institute.
            </motion.p>

            <div className="ug-course-grid">
              {courses.map((c, i) => (
                <motion.article
                  key={c.id}
                  className="ug-course-card"
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.55, delay: i * 0.08, ease }}
                >
                  {/* ── Shimmer overlay ── */}
                  <div className="ug-course-shimmer" />

                  {/* ── Top accent ribbon ── */}
                  <div className="ug-course-ribbon" />

                  {/* ── Decorative watermark ── */}
                  <div className="ug-course-watermark">{gradCap}</div>

                  {/* ── Header: icon + code + number ── */}
                  <div className="ug-course-header">
                    <div className="ug-course-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                        <path d="M6 12v5c3 3 9 3 12 0v-5" />
                      </svg>
                    </div>
                    <div className="ug-course-header-right">
                      <span className="ug-course-code">{c.generalCode}</span>
                      <span className="ug-course-num">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                  </div>

                  {/* ── Badges row ── */}
                  <div className="ug-course-badges">
                    <span className="ug-badge ug-badge-approved">
                      {shieldIcon} AICTE
                    </span>
                    <span className="ug-badge ug-badge-accredited">
                      {checkIcon} NBA
                    </span>
                  </div>

                  {/* ── Course name ── */}
                  <h3 className="ug-course-name">{c.courseName}</h3>

                  {/* ── Description ── */}
                  {c.courseDescription && (
                    <p className="ug-course-desc">{c.courseDescription}</p>
                  )}

                  {/* ── Info chips ── */}
                  <div className="ug-course-chips">
                    <span className="ug-chip">
                      {clockIcon}
                      <span>4 Years</span>
                    </span>
                    <span className="ug-chip">
                      {bookIcon}
                      <span>12th PCM</span>
                    </span>
                    <span className="ug-chip">
                      {gradCap}
                      <span>UG</span>
                    </span>
                  </div>

                  {/* ── Intake stat panels ── */}
                  <div className="ug-course-intakes">
                    <div className="ug-intake-panel">
                      <div className="ug-intake-icon">{usersIcon}</div>
                      <div className="ug-intake-info">
                        <span className="ug-intake-num">{c.generalIntake}</span>
                        <span className="ug-intake-label">General Intake</span>
                      </div>
                    </div>
                    {c.tfwsIntake > 0 && (
                      <div className="ug-intake-panel ug-intake-tfws">
                        <div className="ug-intake-icon">{starIcon}</div>
                        <div className="ug-intake-info">
                          <span className="ug-intake-num">{c.tfwsIntake}</span>
                          <span className="ug-intake-label">TFWS</span>
                        </div>
                      </div>
                    )}
                  </div>

                 
                </motion.article>
              ))}
            </div>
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

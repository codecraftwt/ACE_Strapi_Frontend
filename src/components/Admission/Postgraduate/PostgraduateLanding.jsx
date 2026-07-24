import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

const totalDocs = (yr) =>
  (yr.tabs || []).reduce((s, t) => s + (t.documents?.length || 0), 0);

const mortarIcon = (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
    <path d="M6 12v5c3 3 9 3 12 0v-5" />
    <circle cx="12" cy="7" r="1" fill="currentColor" />
  </svg>
);

const arrow = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
);

export default function PostgraduateLanding({ academicYears, instituteCode, onExplore }) {
  const courses = instituteCode?.courses || [];

  return (
    <motion.div
      className="pg-landing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease }}
    >
      {/* ═══ HERO ═══ */}
      <div className="pg-hero">
        <div className="pg-hero-bg">
          <div className="pg-shape pg-shape-1" />
          <div className="pg-shape pg-shape-2" />
          <div className="pg-shape pg-shape-3" />
          <div className="pg-grid" />
        </div>
        <div className="pg-hero-inner">
          <motion.div
            className="pg-hero-icon"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease }}
          >
            {mortarIcon}
          </motion.div>
          <motion.h1
            className="pg-hero-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease }}
          >
            Postgraduate Admissions
          </motion.h1>
          <motion.div
            className="pg-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
          />
          <motion.p
            className="pg-hero-sub"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease }}
          >
            Explore M.Tech programs, view admission documents, and access
            merit lists for the current academic session.
          </motion.p>
          {instituteCode && (
            <motion.div
              className="pg-hero-code"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3, ease }}
            >
              <span>Institute Code</span>
              <strong>{instituteCode.code}</strong>
            </motion.div>
          )}
        </div>
        {/* Floating icons */}
        <motion.div
          className="pg-hero-float pg-hero-float-1"
          animate={{ y: [0, -8, 0], rotate: [0, 3, -3, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </motion.div>
        <motion.div
          className="pg-hero-float pg-hero-float-2"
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
      <div className="pg-body">
        <div className="pg-container">
          <motion.span
            className="pg-section-tag"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease }}
          >
            SELECT SESSION
          </motion.span>
          <motion.h2
            className="pg-section-title"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.05, ease }}
          >
            Choose Admission Year
          </motion.h2>
          <motion.p
            className="pg-section-sub"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1, ease }}
          >
            Select an academic session to view documents, merit lists, and admission notifications.
          </motion.p>

          <div className="pg-year-cards">
            {academicYears.map((yr, i) => {
              const docs = totalDocs(yr);
              const isLatest = i === 0;
              return (
                <motion.div
                  key={yr.id}
                  className={`pg-year-card ${isLatest ? "pg-year-card-latest" : ""}`}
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
                  {isLatest && <div className="pg-year-badge">Current Session</div>}
                  <div className="pg-year-icon">{mortarIcon}</div>
                  <div className="pg-year-range">
                    <span>{yr.year.split("-")[0]}</span>
                    <span className="pg-year-dash">-</span>
                    <span>{yr.year.split("-")[1]}</span>
                  </div>
                  <div className="pg-year-meta">
                    <span>{docs} Document{docs !== 1 ? "s" : ""}</span>
                    <span>{(yr.tabs || []).length} Tab{(yr.tabs || []).length !== 1 ? "s" : ""}</span>
                  </div>
                  <button className="pg-year-btn" tabIndex={-1}>
                    Explore Session {arrow}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═══ COURSES ═══ */}
      {courses.length > 0 && (
        <div className="pg-section pg-section-alt" id="pg-courses">
          <div className="pg-container">
            <motion.span
              className="pg-section-tag"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease }}
            >
              PROGRAMS
            </motion.span>
            <motion.h2
              className="pg-section-title"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.05, ease }}
            >
              Available Programs
            </motion.h2>
            <motion.p
              className="pg-section-sub"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1, ease }}
            >
              M.Tech programs with specialization tracks available at the institute.
            </motion.p>

            {/* Summary Stats */}
            <motion.div
              className="pg-course-summary"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.1, ease }}
            >
              <div className="pg-course-summary-item">
                <span className="pg-course-summary-num">{courses.length}</span>
                <span className="pg-course-summary-label">Programs</span>
              </div>
              <div className="pg-course-summary-div" />
              <div className="pg-course-summary-item">
                <span className="pg-course-summary-num">
                  {courses.reduce((s, c) => s + c.generalIntake, 0)}
                </span>
                <span className="pg-course-summary-label">General Intake</span>
              </div>
              <div className="pg-course-summary-div" />
              <div className="pg-course-summary-item">
                <span className="pg-course-summary-num">
                  {courses.reduce((s, c) => s + c.tfwsIntake, 0)}
                </span>
                <span className="pg-course-summary-label">TFWS Intake</span>
              </div>
            </motion.div>

            {/* Course Cards */}
            <div className="pg-course-cards">
              {courses.map((c, i) => (
                <motion.div
                  key={c.id}
                  className="pg-course-card"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.06, ease }}
                  whileHover={{ y: -6, scale: 1.02 }}
                >
                  <div className="pg-course-card-top">
                    <span className="pg-course-card-num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="pg-course-card-code">{c.generalCode}</span>
                  </div>
                  <h3 className="pg-course-card-name">{c.courseName}</h3>
                  {c.courseDescription && (
                    <p className="pg-course-card-desc">{c.courseDescription}</p>
                  )}
                  <div className="pg-course-card-meta">
                    <div className="pg-course-card-meta-item">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>4 Years</span>
                    </div>
                    <div className="pg-course-card-meta-item">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
                      </svg>
                      <span>12th PCM</span>
                    </div>
                  </div>
                  <div className="pg-course-card-footer">
                    <div className="pg-course-card-intake">
                      <span className="pg-course-card-intake-num">{c.generalIntake}</span>
                      <span className="pg-course-card-intake-label">General Intake</span>
                    </div>
                    {c.tfwsIntake > 0 && (
                      <div className="pg-course-card-intake pg-course-card-tfws">
                        <span className="pg-course-card-intake-num">{c.tfwsIntake}</span>
                        <span className="pg-course-card-intake-label">TFWS</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

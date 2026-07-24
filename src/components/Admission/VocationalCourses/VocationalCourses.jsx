import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./VocationalCourses.css";

const ease = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 28, filter: "blur(4px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.65, ease } },
};

/* ═══ SVG Icons ═══ */
const wrenchIcon = (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);

const calendarIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" />
  </svg>
);

const usersIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const clockIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
  </svg>
);

const bookIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
  </svg>
);

const linkIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);

const arrow = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
);

const infoIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
  </svg>
);

const gradCapIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
  </svg>
);

const globeIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><line x1="2" x2="22" y1="12" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const buildingIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="16" height="20" x="4" y="2" rx="2" ry="2" /><path d="M9 22v-4h6v4" /><path d="M8 6h.01" /><path d="M16 6h.01" /><path d="M12 6h.01" /><path d="M12 10h.01" /><path d="M12 14h.01" /><path d="M16 10h.01" /><path d="M16 14h.01" /><path d="M8 10h.01" /><path d="M8 14h.01" />
  </svg>
);

const briefcaseIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="14" x="2" y="7" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

const alertIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" x2="12" y1="9" y2="13" /><line x1="12" x2="12.01" y1="17" y2="17" />
  </svg>
);

const chevronDown = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const backIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5" /><path d="m12 19-7-7 7-7" />
  </svg>
);

/* ═══ Loading / Error ═══ */
function Loading() {
  return (
    <div className="vc-loading">
      <div className="vc-loading-spinner" />
      <span>Loading Vocational Courses...</span>
    </div>
  );
}

function ErrorMsg({ msg }) {
  return <div className="vc-error">{msg}</div>;
}

/* ═══════════════════════════════════════════════════════════════════════════
   WHY CHOOSE BIM — Slider Panel (IQAC-style)
   ═══════════════════════════════════════════════════════════════════════════ */
function WhyChooseBim({ data }) {
  const [expanded, setExpanded] = useState(false);
  const [activeSkill, setActiveSkill] = useState(null);

  if (!data) return null;

  const marketParagraphs = (data.marketReport || "").split("\n\n").filter(Boolean);

  return (
    <div className="vc-why">
      <span className="vc-tag">WHY CHOOSE BIM</span>
      <h2 className="vc-section-title vc-section-title-center">Why Choose BIM Technology?</h2>

      {/* ═══ Market Report — Slider Panel ═══ */}
      <div className="vc-slider-panel">
        <motion.div
          className="vc-slider-first"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease }}
        >
          <div className="vc-slider-first-inner">
            <div className="vc-slider-icon">{globeIcon}</div>
            <div>
              <h3 className="vc-slider-label">Global Market Report</h3>
              {marketParagraphs[0] && <p className="vc-slider-preview">{marketParagraphs[0]}</p>}
            </div>
          </div>

          {!expanded && marketParagraphs.length > 1 && (
            <motion.button
              className="vc-slider-trigger"
              onClick={() => setExpanded(true)}
              whileHover={{ x: 4, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.97 }}
            >
              <span>Continue Reading</span>
              {arrow}
            </motion.button>
          )}
        </motion.div>

        <AnimatePresence>
          {expanded && marketParagraphs.length > 1 && (
            <motion.div
              className="vc-slider-expanded"
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{
                x: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.4, ease: "easeOut" },
              }}
            >
              <div className="vc-slider-expanded-header">
                <span className="vc-slider-expanded-label">
                  {globeIcon}
                  Continue reading about Global BIM Market
                </span>
                <button
                  className="vc-slider-close"
                  onClick={() => setExpanded(false)}
                  aria-label="Collapse"
                >
                  {backIcon}
                </button>
              </div>
              <div className="vc-slider-expanded-body">
                {marketParagraphs.slice(1).map((para, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, delay: 0.15 + i * 0.08, ease }}
                  >
                    {para}
                  </motion.p>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ═══ Quick Info Cards ═══ */}
      <div className="vc-why-info-grid">
        {data.ariiaFramework && (
          <motion.div
            className="vc-why-info-card"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            whileHover={{ y: -4 }}
          >
            <div className="vc-why-info-icon vc-why-info-icon-orange">{buildingIcon}</div>
            <h4 className="vc-why-info-title">ARIIA Framework</h4>
            <p className="vc-why-info-text">{data.ariiaFramework}</p>
          </motion.div>
        )}

        {data.placementMechanism && (
          <motion.div
            className="vc-why-info-card"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            whileHover={{ y: -4 }}
          >
            <div className="vc-why-info-icon vc-why-info-icon-navy">{briefcaseIcon}</div>
            <h4 className="vc-why-info-title">Placement Mechanism</h4>
            <p className="vc-why-info-text">{data.placementMechanism}</p>
          </motion.div>
        )}
      </div>

      {/* ═══ Skill Gaps — Expandable Cards ═══ */}
      {data.skillGaps?.length > 0 && (
        <div className="vc-skill-gaps">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease }}
          >
            <span className="vc-tag">INDUSTRY INSIGHTS</span>
            <h3 className="vc-section-title vc-section-title-center">Addressing Skill Gaps</h3>
            <p className="vc-section-sub">Key industry challenges that BIM Technology programs are designed to solve.</p>
          </motion.div>

          <div className="vc-skill-cards">
            {data.skillGaps.map((gap, i) => {
              const isActive = activeSkill === gap.id;
              return (
                <motion.div
                  key={gap.id}
                  className={`vc-skill-card ${isActive ? "vc-skill-card-active" : ""}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: i * 0.1, ease }}
                >
                  <button
                    className="vc-skill-header"
                    onClick={() => setActiveSkill(isActive ? null : gap.id)}
                  >
                    <div className="vc-skill-header-left">
                      <div className="vc-skill-num">{String(i + 1).padStart(2, "0")}</div>
                      <div>
                        <h4 className="vc-skill-trade">{gap.trade}</h4>
                        <span className="vc-skill-badge">{alertIcon} Industry Challenge</span>
                      </div>
                    </div>
                    <motion.div
                      className="vc-skill-chevron"
                      animate={{ rotate: isActive ? 180 : 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      {chevronDown}
                    </motion.div>
                  </button>

                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        className="vc-skill-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease }}
                      >
                        <p className="vc-skill-desc">{gap.description}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
export default function VocationalCourses() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const url = `${config.BASE_URL}/api/admission?populate[vocationalCourses][populate][bimTechnology][populate][enrollmentProcedure][populate][steps][populate]=*&populate[vocationalCourses][populate][bimTechnology][populate][courses][populate]=*&populate[vocationalCourses][populate][poster][populate]=*&populate[vocationalCourses][populate][bimTechnology][populate][whyChooseBim][populate]=*`;
    fetch(url)
      .then((r) => { if (!r.ok) throw new Error("Failed to load"); return r.json(); })
      .then((d) => setData(d.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="vc"><Loading /></div>;
  if (error) return <div className="vc"><ErrorMsg msg={error} /></div>;

  const vc = data?.vocationalCourses;
  if (!vc) return <div className="vc"><ErrorMsg msg="No vocational course data found." /></div>;

  const bim = vc.bimTechnology;
  const posters = vc.poster || [];
  const posterUrl = posters[0]
    ? `${config.BASE_URL}${posters[0].formats?.small?.url || posters[0].url}`
    : null;

  if (!bim) return <div className="vc"><ErrorMsg msg="No BIM Technology program data available." /></div>;

  return (
    <motion.div
      className="vc"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* ═══ HERO ═══ */}
      <div className="vc-hero">
        <div className="vc-hero-bg">
          <div className="vc-shape vc-shape-1" />
          <div className="vc-shape vc-shape-2" />
          <div className="vc-shape vc-shape-3" />
          <div className="vc-grid-bg" />
        </div>
        <div className="vc-hero-inner">
          <motion.div
            className="vc-hero-badge"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1, ease }}
          >
            {bim.badge}
          </motion.div>
          <motion.div
            className="vc-hero-icon"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.15, ease }}
          >
            {wrenchIcon}
          </motion.div>
          <motion.h1
            className="vc-hero-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease }}
          >
            {bim.title}
          </motion.h1>
          <motion.div
            className="vc-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.25, ease }}
          />
          <motion.p
            className="vc-hero-sub"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease }}
          >
            {bim.tagline}
          </motion.p>

          <motion.div
            className="vc-hero-pills"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.4, ease }}
          >
            <div className="vc-pill">{calendarIcon}<span>{bim.duration}</span></div>
            <div className="vc-pill">{usersIcon}<span>{bim.capacity}</span></div>
          </motion.div>
        </div>

        <motion.div className="vc-float vc-float-1" animate={{ y: [0, -8, 0], rotate: [0, 3, -3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>{bookIcon}</motion.div>
        <motion.div className="vc-float vc-float-2" animate={{ y: [0, 10, 0], rotate: [0, -4, 4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}>{gradCapIcon}</motion.div>
      </div>

      {/* ═══ POSTER + ABOUT ═══ */}
      <div className="vc-body">
        <div className="vc-container">
          <div className="vc-about-layout">
            {posterUrl && (
              <motion.div className="vc-poster-wrap" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }}>
                <div className="vc-poster-card">
                  <img src={posterUrl} alt={posters[0]?.alternativeText || bim.title} className="vc-poster-img" loading="lazy" />
                  <div className="vc-poster-shine" />
                </div>
              </motion.div>
            )}

            <motion.div className="vc-about" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }}>
              <span className="vc-tag">ABOUT THE PROGRAM</span>
              <h2 className="vc-section-title">About BIM Technology</h2>
              {bim.about && bim.about.split("\n\n").filter(Boolean).map((para, i) => (
                <p key={i} className="vc-about-text">{para}</p>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* ═══ DESCRIPTION ═══ */}
      {bim.description && (
        <div className="vc-section-alt">
          <div className="vc-container">
            <motion.div className="vc-desc-card" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }}>
              <div className="vc-desc-icon">{infoIcon}</div>
              <div>
                <h3 className="vc-desc-title">Program Overview</h3>
                <p className="vc-desc-text">{bim.description}</p>
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* ═══ DETAILS GRID ═══ */}
      <div className="vc-body">
        <div className="vc-container">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }}>
            <span className="vc-tag">KEY DETAILS</span>
            <h2 className="vc-section-title vc-section-title-center">Program Information</h2>
          </motion.div>

          <div className="vc-details-grid">
            {[
              { icon: usersIcon, label: "Eligibility", value: bim.eligibility, color: "orange" },
              { icon: usersIcon, label: "Seats", value: bim.seats, color: "navy" },
              { icon: clockIcon, label: "Schedule", value: bim.courseSchedule, color: "green" },
              { icon: calendarIcon, label: "Duration", value: bim.duration, color: "purple" },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                className="vc-detail-card"
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                whileHover={{ y: -4 }}
              >
                <div className={`vc-detail-icon vc-detail-icon-${item.color}`}>{item.icon}</div>
                <h4 className="vc-detail-label">{item.label}</h4>
                <p className="vc-detail-value">{item.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ WHY CHOOSE BIM ═══ */}
      {bim.whyChooseBim && (
        <div className="vc-section-alt">
          <div className="vc-container">
            <WhyChooseBim data={bim.whyChooseBim} />
          </div>
        </div>
      )}

      {/* ═══ COURSES OFFERED ═══ */}
      {bim.courses?.length > 0 && (
        <div className="vc-body">
          <div className="vc-container">
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }}>
              <span className="vc-tag">COURSES</span>
              <h2 className="vc-section-title vc-section-title-center">Courses Offered</h2>
              <p className="vc-section-sub">Available programs under BIM Technology vocational training.</p>
            </motion.div>

            <div className="vc-course-cards">
              {bim.courses.map((course, i) => (
                <motion.div
                  key={course.id}
                  className="vc-course-card"
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-40px" }}
                  whileHover={{ y: -6, scale: 1.02 }}
                >
                  <div className="vc-course-num">{String(i + 1).padStart(2, "0")}</div>
                  <h3 className="vc-course-name">{course.courseName}</h3>
                  <div className="vc-course-bar" />
                  <div className="vc-course-meta">{clockIcon}<span>{bim.duration}</span></div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══ ENROLLMENT PROCEDURE ═══ */}
      {bim.enrollmentProcedure?.steps?.length > 0 && (
        <div className="vc-section-alt">
          <div className="vc-container">
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }}>
              <span className="vc-tag">HOW TO ENROLL</span>
              <h2 className="vc-section-title vc-section-title-center">Enrollment Procedure</h2>
              <p className="vc-section-sub">Follow these simple steps to enroll in the BIM Technology program.</p>
            </motion.div>

            <div className="vc-steps">
              {bim.enrollmentProcedure.steps.map((step, i) => (
                <motion.div
                  key={step.id}
                  className="vc-step"
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-40px" }}
                >
                  <div className="vc-step-left">
                    <div className="vc-step-num">{step.stepNumber}</div>
                    {i < bim.enrollmentProcedure.steps.length - 1 && <div className="vc-step-line" />}
                  </div>
                  <div className="vc-step-content">
                    <h4 className="vc-step-title">Step {step.stepNumber}</h4>
                    <p className="vc-step-text">{step.instruction}</p>
                    {step.instruction.includes("http") && (
                      <a href={step.instruction.match(/https?:\/\/[^\s]+/)?.[0]} target="_blank" rel="noopener noreferrer" className="vc-btn vc-btn-outline vc-btn-sm">
                        {linkIcon}<span>Visit Link</span>
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══ CTA ═══ */}
      <div className="vc-cta-wrap">
        <div className="vc-container">
          <motion.div className="vc-cta" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }}>
            <div className="vc-cta-content">
              <h3 className="vc-cta-title">Ready to Start Your BIM Journey?</h3>
              <p className="vc-cta-text">Join the 4th batch of our UGC-NSQF approved vocational program and advance your career in BIM Technology.</p>
            </div>
            {bim.enrollmentProcedure?.steps?.[0]?.instruction?.includes("http") && (
              <a href={bim.enrollmentProcedure.steps[0].instruction.match(/https?:\/\/[^\s]+/)?.[0]} target="_blank" rel="noopener noreferrer" className="vc-btn vc-btn-cta">
                Enroll Now {arrow}
              </a>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

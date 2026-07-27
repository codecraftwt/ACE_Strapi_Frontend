import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./AcademicCalendar.css";

const ease = [0.22, 1, 0.36, 1];

export default function AcademicCalendar() {
  const [yearGroups, setYearGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeYear, setActiveYear] = useState(null);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/academic?populate[academicCalender][populate][yeargroup][populate]=*`
        );
        const json = await res.json();
        const groups = json.data?.academicCalender?.yeargroup || [];
        setYearGroups(groups);
        if (groups.length > 0) setActiveYear(groups[0].title);
      } catch (e) {
        console.error("AcademicCalendar fetch error:", e);
        setError("Failed to load academic calendar.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectedYear = yearGroups.find((g) => g.title === activeYear);
  const events = selectedYear?.Events || [];

  if (loading) {
    return (
      <div className="ac-loading">
        <div className="ac-spinner" />
        <p>Loading Academic Calendar...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ac-loading">
        <p className="ac-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="ac">
      <AnimatePresence>
        {activePdf && (
          <motion.div
            className="ac-pdf-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="ac-pdf-bar">
              <button
                className="ac-pdf-back"
                onClick={() => setActivePdf(null)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                </svg>
                Back
              </button>
              <span className="ac-pdf-label">{activePdf.title || activePdf.Tilte}</span>
            </div>
            <iframe
              src={activePdf.Link}
              title={activePdf.title || activePdf.Tilte}
              className="ac-pdf-frame"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <section className="ac-hero">
        <div className="ac-hero-bg">
          <div className="ac-shape ac-shape-1" />
          <div className="ac-shape ac-shape-2" />
          <div className="ac-shape ac-shape-3" />
          <div className="ac-grid-overlay" />
        </div>
        <div className="ac-hero-inner">
          <motion.span
            className="ac-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            ACADEMICS
          </motion.span>
          <motion.h1
            className="ac-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease }}
          >
            Academic Calendar
          </motion.h1>
          <motion.div
            className="ac-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.12, ease }}
          />
          <motion.p
            className="ac-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            Semester-wise academic calendars across all academic years
          </motion.p>
        </div>
      </section>

      <section className="ac-content">
        <div className="ac-container">
          {yearGroups.length === 0 ? (
            <div className="ac-empty">
              <p>No academic calendar data available.</p>
            </div>
          ) : (
            <>
              <motion.div
                className="ac-year-tabs"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25, ease }}
              >
                {yearGroups.map((group) => (
                  <button
                    key={group.id}
                    className={`ac-year-tab ${activeYear === group.title ? "ac-year-tab--active" : ""}`}
                    onClick={() => setActiveYear(group.title)}
                  >
                    <span className="ac-year-tab-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                    </span>
                    {group.title}
                    <span className="ac-year-tab-count">{group.Events?.length || 0}</span>
                  </button>
                ))}
              </motion.div>

              <div className="ac-events">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeYear}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3, ease }}
                    className="ac-events-grid"
                  >
                    {events.length === 0 ? (
                      <div className="ac-empty">
                        <p>No events for this academic year.</p>
                      </div>
                    ) : (
                      events.map((event, idx) => (
                        <motion.div
                          key={event.id}
                          className="ac-event-card"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: idx * 0.06, ease }}
                          whileHover={{ y: -4 }}
                        >
                          <div className="ac-event-glass">
                            <div className="ac-event-header">
                              <div className="ac-event-icon-wrap">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                  <line x1="16" y1="13" x2="8" y2="13" />
                                  <line x1="16" y1="17" x2="8" y2="17" />
                                </svg>
                              </div>
                              <div className="ac-event-info">
                                <h3 className="ac-event-title">{event.Tilte}</h3>
                              </div>
                            </div>
                            <div className="ac-event-divider" />
                            <div className="ac-event-actions">
                              <button
                                className="ac-event-btn"
                                onClick={() => setActivePdf(event)}
                              >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                                View PDF
                              </button>
                              <a
                                className="ac-event-btn ac-event-btn--outline"
                                href={event.Link}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                              >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                  <polyline points="7 10 12 15 17 10" />
                                  <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                Download
                              </a>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

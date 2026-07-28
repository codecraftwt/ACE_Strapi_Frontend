import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "../../common/SharedButtons/SharedButtons.css";
import "./ExamPaperSetting.css";

const ease = [0.22, 1, 0.36, 1];

function formatDate(d) {
  if (!d) return "";
  const dt = new Date(d);
  return dt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ExamPaperSetting() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/exam-cell?populate[paperSetting][populate]=*`
        );
        const json = await res.json();
        setData(json.data);
      } catch (e) {
        console.error("ExamPaperSetting fetch error:", e);
        setError("Failed to load paper setting data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const papers = data?.paperSetting || [];

  if (loading) {
    return (
      <div className="eps-loading">
        <div className="eps-spinner" />
        <p>Loading Paper Setting Documents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="eps-loading">
        <p className="eps-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="eps">
      {/* ─── Hero ─── */}
      <section className="eps-hero">
        <div className="eps-hero-bg">
          <div className="eps-orb eps-orb-1" />
          <div className="eps-orb eps-orb-2" />
          <div className="eps-orb eps-orb-3" />
          <div className="eps-dots" />
          <div className="eps-line-accent eps-line-1" />
          <div className="eps-line-accent eps-line-2" />
        </div>

        <div className="eps-hero-inner">
          <motion.span
            className="eps-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            EXAM CELL
          </motion.span>

          <motion.h1
            className="eps-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease }}
          >
            Paper{" "}
            <span className="eps-hero-highlight">Setting</span>
          </motion.h1>

          <motion.div
            className="eps-hero-divider"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.12, ease }}
          />

          <motion.p
            className="eps-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            Question paper setting documents for all examination categories
          </motion.p>
        </div>
      </section>

      {/* ─── Content ─── */}
      <section className="eps-content">
        <div className="eps-container">
          <motion.div
            className="eps-section-header"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.3, ease }}
          >
            <span className="eps-section-label">DOCUMENTS</span>
            <h2 className="eps-section-title">Examination Paper Setting</h2>
            <div className="eps-section-rule" />
          </motion.div>

          <div className="eps-grid">
            <AnimatePresence>
              {papers.length > 0 ? (
                papers.map((paper, idx) => (
                  <motion.div
                    key={paper.id}
                    className="eps-card"
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.35 + idx * 0.1,
                      ease,
                    }}
                    whileHover={{ y: -6, scale: 1.015 }}
                  >
                    <div className="eps-card-glow" />
                    <div className="eps-card-inner">
                      {/* Icon */}
                      <div className="eps-card-icon">
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="12" y1="18" x2="12" y2="12" />
                          <line x1="9" y1="15" x2="15" y2="15" />
                        </svg>
                      </div>

                      {/* Info */}
                      <div className="eps-card-info">
                        <div className="eps-card-head">
                          <h3 className="eps-card-title">{paper.title}</h3>
                          {paper.date && (
                            <span className="eps-card-date">
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                <line x1="16" y1="2" x2="16" y2="6" />
                                <line x1="8" y1="2" x2="8" y2="6" />
                                <line x1="3" y1="10" x2="21" y2="10" />
                              </svg>
                              {formatDate(paper.date)}
                            </span>
                          )}
                        </div>
                        <p className="eps-card-desc">
                          {paper.description || "Paper setting document for this examination"}
                        </p>
                      </div>

                      {/* Download */}
                      <a
                        href={paper.fileUrl}
                        download
                        className="download-btn"
                      >
                        <span className="download-btn-slide" />
                        <span className="download-btn-docs">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                          </svg>
                          Download
                        </span>
                      </a>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  className="eps-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  <svg
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="eps-empty-icon"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                  <p>No Paper Setting documents found.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
}

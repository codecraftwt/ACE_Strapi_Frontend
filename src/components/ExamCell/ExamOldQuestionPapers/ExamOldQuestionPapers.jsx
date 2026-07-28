import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "../../common/SharedButtons/SharedButtons.css";
import "./ExamOldQuestionPapers.css";

const ease = [0.22, 1, 0.36, 1];

export default function ExamOldQuestionPapers() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/exam-cell?populate[oldQuestionPaper][populate]=*`
        );
        const json = await res.json();
        setData(json.data);
      } catch (e) {
        console.error("ExamOldQuestionPapers fetch error:", e);
        setError("Failed to load old question papers.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const papers = data?.oldQuestionPaper || [];

  if (loading) {
    return (
      <div className="eoq-loading">
        <div className="eoq-spinner" />
        <p>Loading Old Question Papers...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="eoq-loading">
        <p className="eoq-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="eoq">
      {/* ─── Hero ─── */}
      <section className="eoq-hero">
        <div className="eoq-hero-bg">
          <div className="eoq-orb eoq-orb-1" />
          <div className="eoq-orb eoq-orb-2" />
          <div className="eoq-orb eoq-orb-3" />
          <div className="eoq-dots" />
          <div className="eoq-line-accent eoq-line-1" />
          <div className="eoq-line-accent eoq-line-2" />
        </div>

        <div className="eoq-hero-inner">
          <motion.span
            className="eoq-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            EXAM CELL
          </motion.span>

          <motion.h1
            className="eoq-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease }}
          >
            Old Question{" "}
            <span className="eoq-hero-highlight">Papers</span>
          </motion.h1>

          <motion.div
            className="eoq-hero-divider"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.12, ease }}
          />

          <motion.p
            className="eoq-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            Access previous years question papers from our Google Drive collection
          </motion.p>
        </div>
      </section>

      {/* ─── Content ─── */}
      <section className="eoq-content">
        <div className="eoq-container">
          <div className="eoq-cards">
            <AnimatePresence>
              {papers.length > 0 ? (
                papers.map((paper, idx) => (
                  <motion.div
                    key={paper.id}
                    className="eoq-card"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.3 + idx * 0.1, ease }}
                    whileHover={{ y: -5, scale: 1.01 }}
                  >
                    <div className="eoq-card-glow" />
                    <div className="eoq-card-inner">
                      <div className="eoq-card-left">
                        <div className="eoq-card-icon">
                          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                          </svg>
                        </div>
                        <div className="eoq-card-info">
                          <h3 className="eoq-card-title">{paper.title}</h3>
                          <p className="eoq-card-sub">
                            Browse and download previous years question papers
                          </p>
                        </div>
                      </div>

                      <a
                        href={paper.Link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-skew"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                        <span>Open in Drive</span>
                      </a>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  className="eoq-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="eoq-empty-icon">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                    <line x1="12" y1="11" x2="12" y2="17" />
                    <line x1="9" y1="14" x2="15" y2="14" />
                  </svg>
                  <p>No Old Question Papers found.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
}

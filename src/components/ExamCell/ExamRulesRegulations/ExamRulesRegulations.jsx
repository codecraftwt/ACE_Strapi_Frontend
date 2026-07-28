import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import PdfViewer from "../../common/PdfViewer/PdfViewer";
import "../../common/SharedButtons/SharedButtons.css";
import "./ExamRulesRegulations.css";

const ease = [0.22, 1, 0.36, 1];

export default function ExamRulesRegulations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/exam-cell?populate[Rules_Regualtion][populate][FilesData][populate]=*`
        );
        const json = await res.json();
        setData(json.data);
      } catch (e) {
        console.error("ExamRulesRegulations fetch error:", e);
        setError("Failed to load rules & regulations.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const files = data?.Rules_Regualtion?.FilesData || [];

  if (loading) {
    return (
      <div className="err-loading">
        <div className="err-spinner" />
        <p>Loading Exam Rules &amp; Regulations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="err-loading">
        <p className="err-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="err">
      {/* ─── Hero ─── */}
      <section className="err-hero">
        <div className="err-hero-bg">
          <div className="err-orb err-orb-1" />
          <div className="err-orb err-orb-2" />
          <div className="err-orb err-orb-3" />
          <div className="err-dots" />
          <div className="err-line-accent err-line-1" />
          <div className="err-line-accent err-line-2" />
        </div>

        <div className="err-hero-inner">
          <motion.span
            className="err-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            EXAM CELL
          </motion.span>

          <motion.h1
            className="err-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease }}
          >
            Rules &amp;{" "}
            <span className="err-hero-highlight">Regulations</span>
          </motion.h1>

          <motion.div
            className="err-hero-divider"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.12, ease }}
          />

          <motion.p
            className="err-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            Official examination rules &amp; regulations for all programs at KIT
          </motion.p>
        </div>
      </section>

      {/* ─── Documents ─── */}
      <section className="err-content">
        <div className="err-container">
          <motion.div
            className="err-section-header"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.3, ease }}
          >
            <span className="err-section-label">DOCUMENTS</span>
            <h2 className="err-section-title">Revised Rules &amp; Regulations</h2>
            <div className="err-section-rule" />
          </motion.div>

          <div className="err-docs-grid">
            <AnimatePresence>
              {files.length > 0 ? (
                files.map((file, idx) => (
                  <motion.div
                    key={file.id}
                    className="err-doc-card"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.35 + idx * 0.08, ease }}
                    whileHover={{ y: -6, scale: 1.01 }}
                  >
                    <div className="err-doc-glow" />
                    <div className="err-doc-inner">
                      <div className="err-doc-num">
                        <span>{String(idx + 1).padStart(2, "0")}</span>
                      </div>
                      <div className="err-doc-icon-wrap">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                          <polyline points="10 9 9 9 8 9" />
                        </svg>
                      </div>
                      <div className="err-doc-info">
                        <h3 className="err-doc-title">{file.title}</h3>
                        <p className="err-doc-sub">
                          Official examination rules and regulations document
                        </p>
                      </div>
                      <div className="err-doc-actions">
                        <button
                          className="btn-skew"
                          onClick={() => setActivePdf(file)}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          <span>View Document</span>
                        </button>
                        <a
                          href={file.Link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="download-btn"
                        >
                          <span className="download-btn-slide" />
                          <span className="download-btn-docs">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            Download
                          </span>
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  className="err-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="err-empty-icon">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                  <p>No Rules &amp; Regulations documents found.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <PdfViewer
        url={activePdf?.Link}
        title={activePdf?.title}
        onClose={() => setActivePdf(null)}
      />
    </div>
  );
}

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import config from "../../../config";
import "./RDSection.css";

const ease = [0.22, 1, 0.36, 1];

const RD_LINKS = [
  { path: "/paper_pub_det", label: "Paper Publication", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
  { path: "/IPR", label: "IPR Details", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> },
  { path: "/R_D_policy", label: "R&D Policy", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg> },
];

export default function PaperPublication() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/academic?populate[ResearchDevelopment][populate]=*`
        );
        const json = await res.json();
        setFiles(json.data?.ResearchDevelopment?.Files || []);
      } catch (e) {
        console.error("PaperPublication fetch error:", e);
        setError("Failed to load paper publication data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const doc = files.find((f) => f.title?.toLowerCase().includes("paper"));

  if (loading) {
    return (
      <div className="rd-loading">
        <div className="rd-spinner" />
        <p>Loading Paper Publication Details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rd-loading">
        <p className="rd-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="rd">
      {/* PDF Overlay */}
      <AnimatePresence>
        {activePdf && (
          <motion.div
            className="rd-pdf-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="rd-pdf-bar">
              <button className="rd-pdf-back" onClick={() => setActivePdf(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" />
                  <path d="M12 19l-7-7 7-7" />
                </svg>
                Back
              </button>
              <span className="rd-pdf-label">{activePdf.title}</span>
            </div>
            <iframe src={activePdf.Link} title={activePdf.title} className="rd-pdf-frame" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="rd-hero">
        <div className="rd-hero-bg">
          <div className="rd-shape rd-shape-1" />
          <div className="rd-shape rd-shape-2" />
          <div className="rd-shape rd-shape-3" />
          <div className="rd-grid-overlay" />
        </div>
        <div className="rd-hero-inner">
          <motion.span className="rd-tag" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
            RESEARCH &amp; DEVELOPMENT
          </motion.span>
          <motion.h1 className="rd-hero-title" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.06, ease }}>
            Paper Publication Details
          </motion.h1>
          <motion.div className="rd-hero-rule" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.55, delay: 0.12, ease }} />
          <motion.p className="rd-hero-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.2 }}>
            Research papers published by faculty and students
          </motion.p>
        </div>
      </section>

      {/* R&D Nav */}
      <div className="rd-nav-section">
        <nav className="rd-nav">
          {RD_LINKS.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`rd-nav-link ${link.path === "/paper_pub_det" ? "rd-nav-link--active" : ""}`}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Content */}
      <section className="rd-content">
        <div className="rd-container">
          {doc ? (
            <motion.div
              className="rd-doc-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease }}
              whileHover={{ y: -4 }}
            >
              <div className="rd-doc-glass">
                <div className="rd-doc-icon-wrap">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <div className="rd-doc-info">
                  <h3 className="rd-doc-title">{doc.title}</h3>
                  <p className="rd-doc-sub">
                    Comprehensive list of all research papers published by the institution
                  </p>
                </div>
                <div className="rd-doc-actions">
                  <button className="rd-doc-btn" onClick={() => setActivePdf(doc)}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    View PDF
                  </button>
                  <a className="rd-doc-btn rd-doc-btn--outline" href={doc.Link} target="_blank" rel="noopener noreferrer" download>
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
          ) : (
            <div className="rd-empty">
              <p>No paper publication data found.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./InternshipSection.css";

const ease = [0.22, 1, 0.36, 1];

const NAV_LINKS = [
  { path: "/intership_policy", label: "Overview" },
  { path: "/UG_intern_policy_2024-25", label: "UG 2024-25" },
  { path: "/UG_intern_policy_NEP_2026_27", label: "UG NEP 2026-27" },
  { path: "/PG_intership_policy", label: "PG Policy" },
  { path: "/guidelines_for _intership", label: "Guidelines" },
];

const ACTIVE_PATH = "/guidelines_for _intership";

const MATCH = (t) => t?.toLowerCase().includes("guideline");

export default function InternshipGuidelines() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${config.BASE_URL}/api/academic?populate[IntershipPolicy][populate]=*`);
        const json = await res.json();
        setFiles(json.data?.IntershipPolicy?.intershipData || []);
      } catch (e) {
        console.error("InternshipGuidelines fetch error:", e);
        setError("Failed to load internship guidelines.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const doc = files.find((f) => MATCH(f.Title));

  if (loading) {
    return (<div className="ip-loading"><div className="ip-spinner" /><p>Loading Internship Guidelines...</p></div>);
  }

  if (error) {
    return (<div className="ip-loading"><p className="ip-error">{error}</p></div>);
  }

  return (
    <div className="ip">
      <AnimatePresence>
        {activePdf && (
          <motion.div className="ip-pdf-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="ip-pdf-bar">
              <button className="ip-pdf-back" onClick={() => setActivePdf(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></svg>
                Back
              </button>
              <span className="ip-pdf-label">{activePdf.title || activePdf.Title}</span>
            </div>
            <iframe src={activePdf.Link} title={activePdf.title || activePdf.Title} className="ip-pdf-frame" />
          </motion.div>
        )}
      </AnimatePresence>

      <section className="ip-hero">
        <div className="ip-hero-bg">
          <div className="ip-shape ip-shape-1" /><div className="ip-shape ip-shape-2" /><div className="ip-shape ip-shape-3" />
          <div className="ip-grid-overlay" />
        </div>
        <div className="ip-hero-inner">
          <motion.span className="ip-tag" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>ACADEMICS</motion.span>
          <motion.h1 className="ip-hero-title" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.06, ease }}>Guidelines for Internship &amp; Project</motion.h1>
          <motion.div className="ip-hero-rule" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.55, delay: 0.12, ease }} />
          <motion.p className="ip-hero-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.2 }}>Guidelines for internship and project accounted through KITE</motion.p>
        </div>
      </section>

      <div className="ip-nav-section">
        <nav className="ip-nav">
          {NAV_LINKS.map((link) => (
            <Link key={link.path} to={link.path} className={`ip-nav-link ${link.path === ACTIVE_PATH ? "ip-nav-link--active" : ""}`}>{link.label}</Link>
          ))}
        </nav>
      </div>

      <section className="ip-content">
        <div className="ip-container">
          {doc ? (
            <motion.div className="ip-doc-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3, ease }} whileHover={{ y: -4 }}>
              <div className="ip-doc-glass">
                <div className="ip-doc-icon-wrap">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
                </div>
                <div className="ip-doc-info">
                  <h3 className="ip-doc-title">{doc.Title}</h3>
                  <p className="ip-doc-sub">Comprehensive guidelines for internships and projects accounted through KITE</p>
                </div>
                <div className="ip-doc-actions">
                  <button className="ip-doc-btn" onClick={() => setActivePdf(doc)}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                    View PDF
                  </button>
                  <a className="ip-doc-btn ip-doc-btn--outline" href={doc.Link} target="_blank" rel="noopener noreferrer" download>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                    Download
                  </a>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="ip-empty"><p>No document found.</p></div>
          )}
        </div>
      </section>
    </div>
  );
}

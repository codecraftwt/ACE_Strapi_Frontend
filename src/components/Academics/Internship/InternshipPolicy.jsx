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

const FILE_ROUTES = {
  5: "/UG_intern_policy_2024-25",
  6: "/UG_intern_policy_NEP_2026_27",
  7: "/PG_intership_policy",
  8: "/guidelines_for _intership",
};

export default function InternshipPolicy() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/academic?populate[IntershipPolicy][populate]=*`
        );
        const json = await res.json();
        setFiles(json.data?.IntershipPolicy?.intershipData || []);
      } catch (e) {
        console.error("InternshipPolicy fetch error:", e);
        setError("Failed to load internship policy data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="ip-loading">
        <div className="ip-spinner" />
        <p>Loading Internship Policies...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ip-loading">
        <p className="ip-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="ip">
      {/* PDF Overlay */}
      <AnimatePresence>
        {activePdf && (
          <motion.div className="ip-pdf-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="ip-pdf-bar">
              <button className="ip-pdf-back" onClick={() => setActivePdf(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></svg>
                Back
              </button>
              <span className="ip-pdf-label">{activePdf.title}</span>
            </div>
            <iframe src={activePdf.Link} title={activePdf.title} className="ip-pdf-frame" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="ip-hero">
        <div className="ip-hero-bg">
          <div className="ip-shape ip-shape-1" />
          <div className="ip-shape ip-shape-2" />
          <div className="ip-shape ip-shape-3" />
          <div className="ip-grid-overlay" />
        </div>
        <div className="ip-hero-inner">
          <motion.span className="ip-tag" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
            ACADEMICS
          </motion.span>
          <motion.h1 className="ip-hero-title" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.06, ease }}>
            Internship Policy
          </motion.h1>
          <motion.div className="ip-hero-rule" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.55, delay: 0.12, ease }} />
          <motion.p className="ip-hero-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.2 }}>
            Internship policies, guidelines, and project frameworks
          </motion.p>
        </div>
      </section>

      {/* Nav */}
      <div className="ip-nav-section">
        <nav className="ip-nav">
          {NAV_LINKS.map((link) => (
            <Link key={link.path} to={link.path} className={`ip-nav-link ${link.path === "/intership_policy" ? "ip-nav-link--active" : ""}`}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Landing Grid */}
      <section className="ip-content">
        <div className="ip-container">
          {files.length === 0 ? (
            <div className="ip-empty"><p>No internship policy data found.</p></div>
          ) : (
            <div className="ip-landing-grid">
              {files.map((doc, i) => {
                const route = FILE_ROUTES[doc.id];
                return (
                  <motion.div key={doc.id} className="ip-landing-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 + i * 0.07, ease }} whileHover={{ y: -6 }}>
                    <div className="ip-landing-glass">
                      <div className="ip-landing-icon">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                      </div>
                      <h3 className="ip-landing-title">{doc.Title}</h3>
                      <div className="ip-landing-divider" />
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <button className="ip-landing-btn" onClick={() => setActivePdf(doc)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                          View
                        </button>
                        {route && (
                          <Link to={route} className="ip-landing-btn">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                            Details
                          </Link>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

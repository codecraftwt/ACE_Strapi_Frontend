import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./PolicyDocument.css";

const ease = [0.22, 1, 0.36, 1];

const docIcons = [
  <svg key="1" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  <svg key="2" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  <svg key="3" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>,
  <svg key="4" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>,
  <svg key="5" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>,
  <svg key="6" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
];

export default function PolicyDocument() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/academic?populate[policyDocuments][populate]=*`
        );
        const json = await res.json();
        setDocs(json.data?.policyDocuments || []);
      } catch (e) {
        console.error("PolicyDocument fetch error:", e);
        setError("Failed to load policy documents.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="pd-loading">
        <div className="pd-spinner" />
        <p>Loading Policy Documents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pd-loading">
        <p className="pd-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="pd">
      {/* PDF Overlay */}
      <AnimatePresence>
        {activePdf && (
          <motion.div
            className="pd-pdf-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="pd-pdf-bar">
              <button
                className="pd-pdf-back"
                onClick={() => setActivePdf(null)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" />
                  <path d="M12 19l-7-7 7-7" />
                </svg>
                Back to Policy Documents
              </button>
              <span className="pd-pdf-label">{activePdf.title}</span>
            </div>
            <iframe
              src={activePdf.Link}
              title={activePdf.title}
              className="pd-pdf-frame"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="pd-hero">
        <div className="pd-hero-bg">
          <div className="pd-shape pd-shape-1" />
          <div className="pd-shape pd-shape-2" />
          <div className="pd-shape pd-shape-3" />
          <div className="pd-grid-overlay" />
        </div>

        <div className="pd-hero-inner">
          <motion.span
            className="pd-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            ACADEMICS
          </motion.span>
          <motion.h1
            className="pd-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease }}
          >
            Policy Documents
          </motion.h1>
          <motion.div
            className="pd-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.12, ease }}
          />
          <motion.p
            className="pd-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            Official guidelines, policies, and academic frameworks
          </motion.p>
        </div>
      </section>

      {/* Cards Grid */}
      <section className="pd-content">
        <div className="pd-container">
          {docs.length === 0 ? (
            <div className="pd-empty">
              <p>No policy documents found.</p>
            </div>
          ) : (
            <div className="pd-grid">
              {docs.map((doc, i) => (
                <motion.div
                  key={doc.id}
                  className="pd-card"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1 + i * 0.07, ease }}
                  whileHover={{ y: -6 }}
                >
                  <div className="pd-card-glass">
                    <div className="pd-card-icon-wrap">
                      {docIcons[i % docIcons.length]}
                    </div>
                    <h3 className="pd-card-title">{doc.title}</h3>
                    <div className="pd-card-divider" />
                    <button
                      className="pd-card-btn"
                      onClick={() => setActivePdf(doc)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                      View Document
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./RulesRegUG.css";

const ease = [0.22, 1, 0.36, 1];

export default function RulesRegPG() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/academic?populate[RulesRegulations][populate]=*`
        );
        const json = await res.json();
        setData(json.data);
      } catch (e) {
        console.error("RulesRegPG fetch error:", e);
        setError("Failed to load rules & regulations.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const pgDoc = data?.RulesRegulations?.find((r) =>
    r.title?.toLowerCase().includes("pg")
  ) || data?.RulesRegulations?.[1];

  if (loading) {
    return (
      <div className="rr-loading">
        <div className="rr-spinner" />
        <p>Loading Rules &amp; Regulations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rr-loading">
        <p className="rr-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="rr">
      {/* PDF Overlay */}
      <AnimatePresence>
        {activePdf && (
          <motion.div
            className="rr-pdf-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="rr-pdf-bar">
              <button
                className="rr-pdf-back"
                onClick={() => setActivePdf(null)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" />
                  <path d="M12 19l-7-7 7-7" />
                </svg>
                Back to Rules &amp; Regulations
              </button>
              <span className="rr-pdf-label">{activePdf.title}</span>
            </div>
            <iframe
              src={activePdf.Link}
              title={activePdf.title}
              className="rr-pdf-frame"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="rr-hero">
        <div className="rr-hero-bg">
          <div className="rr-shape rr-shape-1" />
          <div className="rr-shape rr-shape-2" />
          <div className="rr-shape rr-shape-3" />
          <div className="rr-grid-overlay" />
        </div>

        <div className="rr-hero-inner">
          <motion.span
            className="rr-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            ACADEMICS
          </motion.span>
          <motion.h1
            className="rr-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease }}
          >
            Rules &amp; Regulation PG
          </motion.h1>
          <motion.div
            className="rr-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.12, ease }}
          />
          <motion.p
            className="rr-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            NEP-2020 Academic Rules for Postgraduate Programs
          </motion.p>
        </div>
      </section>

      {/* Content */}
      <section className="rr-content">
        <div className="rr-container">
          {pgDoc ? (
            <motion.div
              className="rr-doc-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease }}
              whileHover={{ y: -4 }}
            >
              <div className="rr-doc-glass">
                <div className="rr-doc-icon-wrap">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <div className="rr-doc-info">
                  <h3 className="rr-doc-title">{pgDoc.title}</h3>
                  <p className="rr-doc-sub">
                    Official academic rules and regulations for all M.Tech / PG programs under NEP-2020
                  </p>
                </div>
                <button
                  className="rr-doc-btn"
                  onClick={() => setActivePdf(pgDoc)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                  View Document
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="rr-empty">
              <p>No PG Rules &amp; Regulations found.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

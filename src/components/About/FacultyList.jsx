import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../config";
import "./About.css";

const ease = [0.22, 1, 0.36, 1];

export default function FacultyList() {
  const nav = useNavigate();
  const [pdf, setPdf] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/about?populate[facultyList][populate]=*`
        );
        const json = await res.json();
        setPdf(json.data?.facultyList?.[0] || null);
      } catch (e) {
        console.error("Faculty list fetch error:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const pdfUrl = pdf?.link;

  return (
    <section className="fl">
      <div className="fl-glow fl-glow-a" />
      <div className="fl-glow fl-glow-b" />

      {/* ─── Hero ─── */}
      <div className="fl-hero">
        <div className="fl-hero-shapes">
          <div className="fl-hero-shape fl-hero-shape-1" />
          <div className="fl-hero-shape fl-hero-shape-2" />
        </div>
        <motion.button
          className="fl-back"
          onClick={() => nav(-1)}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease }}
          whileHover={{ x: -4 }}
          whileTap={{ scale: 0.95 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" /><path d="m12 19-7-7 7-7" />
          </svg>
          Back
        </motion.button>
        <motion.span
          className="fl-hero-tag"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease }}
        >
          FACULTY DIRECTORY
        </motion.span>
        <motion.h1
          className="fl-hero-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease }}
        >
          Faculty List
        </motion.h1>
        <motion.p
          className="fl-hero-sub"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease }}
        >
          Complete directory of faculty members at KIT College of Engineering
        </motion.p>
      </div>

      {/* ─── Content ─── */}
      <div className="fl-body">
        {loading ? (
          <div className="fl-skeleton">
            <div className="fl-skel-bar" /><div className="fl-skel-bar short" />
          </div>
        ) : !pdf ? (
          <div className="fl-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--fl-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
              <path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" />
            </svg>
            <p>No faculty list document available at the moment.</p>
          </div>
        ) : (
          <motion.div
            className="fl-card"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease }}
          >
            <div className="fl-card-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                <path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" />
              </svg>
            </div>
            <div className="fl-card-info">
              <h3 className="fl-card-title">{pdf.title || "Faculty List"}</h3>
              <p className="fl-card-desc">Download or view the complete faculty directory document</p>
            </div>
            <div className="fl-card-actions">
              {pdfUrl && (
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fl-btn fl-btn-primary"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  </svg>
                  Open PDF
                </a>
              )}
            </div>
          </motion.div>
        )}

        {/* ─── Embedded PDF Viewer ─── */}
        <AnimatePresence>
          {pdfUrl && (
            <motion.div
              className="fl-viewer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5, delay: 0.4, ease }}
            >
              <div className="fl-viewer-header">
                <h3>Document Preview</h3>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fl-viewer-open"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  </svg>
                  Open in New Tab
                </a>
              </div>
              <iframe
                src={pdfUrl}
                className="fl-viewer-frame"
                title="Faculty List PDF"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

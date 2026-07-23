import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../config";
import "./About.css";

const ease = [0.22, 1, 0.36, 1];

export default function NBANAAC() {
  const nav = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/about?populate[accreditation][populate][nbaNaac][populate]=*`
        );
        const json = await res.json();
        setItems(json.data?.accreditation?.nbaNaac || []);
      } catch (e) {
        console.error("NBA/NAAC fetch error:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <section className="bn">
      <div className="bn-glow bn-glow-a" />
      <div className="bn-glow bn-glow-b" />

      {/* ─── Hero ─── */}
      <div className="bn-hero">
        <div className="bn-hero-shapes">
          <div className="bn-hero-shape bn-hero-shape-1" />
          <div className="bn-hero-shape bn-hero-shape-2" />
        </div>
        <motion.button
          className="bn-back"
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
          className="bn-hero-tag"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease }}
        >
          ACCREDITATION
        </motion.span>
        <motion.h1
          className="bn-hero-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease }}
        >
          NBA & NAAC Accreditation
        </motion.h1>
        <motion.p
          className="bn-hero-sub"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease }}
        >
          View accreditation certificates and reports for KIT College of Engineering
        </motion.p>
      </div>

      {/* ─── Content ─── */}
      <div className="bn-body">
        {loading ? (
          <div className="bn-skeleton">
            <div className="fl-skel-bar" /><div className="fl-skel-bar short" />
          </div>
        ) : items.length === 0 ? (
          <div className="bn-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--fl-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
              <path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" />
            </svg>
            <p>No accreditation documents available at the moment.</p>
          </div>
        ) : (
          <div className="bn-list">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                className="bn-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.25 + i * 0.08, ease }}
              >
                <div className="bn-card-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <div className="bn-card-info">
                  <h3 className="bn-card-title">{item.title}</h3>
                  <p className="bn-card-desc">View or download the {item.title} accreditation document</p>
                </div>
                <div className="bn-card-actions">
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bn-btn bn-btn-primary"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      </svg>
                      Open PDF
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* ─── Embedded PDF Viewer ─── */}
        <AnimatePresence>
          {items.length > 0 && items[0].link && (
            <motion.div
              className="bn-viewer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5, delay: 0.4, ease }}
            >
              <div className="bn-viewer-header">
                <h3>{items[0].title} — Document Preview</h3>
                <a
                  href={items[0].link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bn-viewer-open"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  </svg>
                  Open in New Tab
                </a>
              </div>
              <iframe
                src={items[0].link}
                className="bn-viewer-frame"
                title="NBA NAAC PDF"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

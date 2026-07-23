import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import config from "../../config";
import "./About.css";

const ease = [0.22, 1, 0.36, 1];

export default function AICTEApproval() {
  const nav = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/about?populate[accreditation][populate][aicteApproval][populate]=*`
        );
        const json = await res.json();
        setItems(json.data?.accreditation?.aicteApproval || []);
      } catch (e) {
        console.error("AICTE fetch error:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <section className="ai">
      <div className="ai-glow ai-glow-a" />
      <div className="ai-glow ai-glow-b" />

      {/* ─── Hero ─── */}
      <div className="ai-hero">
        <div className="ai-hero-shapes">
          <div className="ai-hero-shape ai-hero-shape-1" />
          <div className="ai-hero-shape ai-hero-shape-2" />
          <div className="ai-hero-shape ai-hero-shape-3" />
        </div>
        <motion.button
          className="ai-back"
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
          className="ai-hero-tag"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease }}
        >
          ACCREDITATION
        </motion.span>
        <motion.h1
          className="ai-hero-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease }}
        >
          AICTE Approval
        </motion.h1>
        <motion.p
          className="ai-hero-sub"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease }}
        >
          Download EOA reports for every academic year from 1994–95 to 2025–26
        </motion.p>
      </div>

      {/* ─── Body ─── */}
      <div className="ai-body">
        {loading ? (
          <div style={{ padding: "48px 0" }}>
            <div className="fl-skel-bar" /><div className="fl-skel-bar short" />
          </div>
        ) : items.length === 0 ? (
          <div className="fl-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--fl-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
              <path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" />
            </svg>
            <p>No AICTE approval documents available at the moment.</p>
          </div>
        ) : (
          <>
            {/* ─── Summary Card ─── */}
            <motion.div
              className="ai-summary"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.25, ease }}
            >
              <div className="ai-summary-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                  <path d="M14 2v6h6" /><path d="m9 15 2 2 4-4" />
                </svg>
              </div>
              <div className="ai-summary-text">
                <h3>{items.length} Academic Years Covered</h3>
                <p>From {items[0]?.academicYear} to {items[items.length - 1]?.academicYear}</p>
              </div>
            </motion.div>

            {/* ─── Table ─── */}
            <motion.div
              className="ai-table-wrap"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32, ease }}
            >
              <table className="ai-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Academic Year</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => {
                    const docUrl = item.downloadDocument?.startsWith("http")
                      ? item.downloadDocument
                      : `${config.BASE_URL}/${item.downloadDocument}`;
                    return (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.3,
                          delay: 0.38 + i * 0.02,
                          ease,
                        }}
                      >
                        <td>{item.serialNo}</td>
                        <td>{item.academicYear}</td>
                        <td>
                          <a
                            href={docUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ai-dl"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <path d="m7 10 5 5 5-5" /><path d="M12 15V3" />
                            </svg>
                            Download
                          </a>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}

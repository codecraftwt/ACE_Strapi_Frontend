import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useInView } from "framer-motion";
import config from "../../config";
import "./AICTEApproval.css";

const ease = [0.22, 1, 0.36, 1];
const PAGE_SIZE = 10;

const pageSlide = {
  enter: (dir) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

function SummaryCard({ items }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      className="ai-summary ai-glass"
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.6, ease }}
    >
      <div className="ai-summary-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="m9 15 2 2 4-4" />
        </svg>
      </div>
      <div className="ai-summary-text">
        <h3>{items.length} Academic Years Covered</h3>
        <p>
          From {items[0]?.academicYear} to{" "}
          {items[items.length - 1]?.academicYear}
        </p>
      </div>
      <div className="ai-summary-badge">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        Verified
      </div>
    </motion.div>
  );
}

export default function AICTEApproval() {
  const nav = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState(1);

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

  const totalPages = Math.ceil(items.length / PAGE_SIZE);
  const pageItems = items.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const goPage = (next) => {
    setDir(next > page ? 1 : -1);
    setPage(next);
  };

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
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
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
        <motion.div
          className="ai-hero-rule"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease }}
        />
        <motion.p
          className="ai-hero-sub"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease }}
        >
          Download EOA reports for every academic year from 1994–95 to 2025–26
        </motion.p>

        {/* Floating icons */}
        <motion.div
          className="ai-hero-float ai-hero-float-1"
          animate={{ y: [0, -8, 0], rotate: [0, 3, -3, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </motion.div>
        <motion.div
          className="ai-hero-float ai-hero-float-2"
          animate={{ y: [0, 10, 0], rotate: [0, -4, 4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </motion.div>
      </div>

      {/* ─── Body ─── */}
      <div className="ai-body">
        {loading ? (
          <div className="ai-loading">
            <div className="ai-spinner" />
            <span>Loading documents...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="ai-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
              <path d="M14 2v6h6" />
              <path d="M16 13H8" />
              <path d="M16 17H8" />
              <path d="M10 9H8" />
            </svg>
            <p>No AICTE approval documents available at the moment.</p>
          </div>
        ) : (
          <>
            <SummaryCard items={items} />

            {/* ─── Pagination (Top) ─── */}
            {totalPages > 1 && (
              <motion.div
                className="ai-pagination"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3, ease }}
              >
                <button
                  className="ai-page-btn"
                  disabled={page === 0}
                  onClick={() => goPage(page - 1)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>

                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    className={`ai-page-dot ${i === page ? "ai-page-active" : ""}`}
                    onClick={() => {
                      setDir(i > page ? 1 : -1);
                      setPage(i);
                    }}
                  >
                    <span>{i + 1}</span>
                  </button>
                ))}

                <button
                  className="ai-page-btn"
                  disabled={page === totalPages - 1}
                  onClick={() => goPage(page + 1)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>

                <span className="ai-page-info">
                  Page {page + 1} of {totalPages}
                </span>
              </motion.div>
            )}

            {/* ─── Table with Pagination ─── */}
            <motion.div
              className="ai-table-wrap ai-glass"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease }}
            >
              {/* Table Header (fixed) */}
              <table className="ai-table">
                <thead>
                  <tr>
                    <th className="ai-th-num">#</th>
                    <th className="ai-th-year">Academic Year</th>
                    <th className="ai-th-action">Action</th>
                  </tr>
                </thead>
              </table>

              {/* Paginated Rows with Slide Animation */}
              <AnimatePresence mode="wait" custom={dir}>
                <motion.div
                  key={page}
                  custom={dir}
                  variants={pageSlide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 350, damping: 35 },
                    opacity: { duration: 0.25 },
                  }}
                >
                  <table className="ai-table">
                    <tbody>
                      {pageItems.map((item, i) => {
                        const docUrl = item.downloadDocument?.startsWith("http")
                          ? item.downloadDocument
                          : `${config.BASE_URL}/${item.downloadDocument}`;

                        return (
                          <tr key={item.id || page * PAGE_SIZE + i}>
                            <td className="ai-td-num">
                              <span className="ai-num-badge">
                                {String(page * PAGE_SIZE + i + 1).padStart(2, "0")}
                              </span>
                            </td>
                            <td className="ai-td-year">
                              <span className="ai-year-text">{item.academicYear}</span>
                            </td>
                            <td className="ai-td-action">
                              <motion.a
                                href={docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ai-btn"
                                whileHover={{ scale: 1.04, y: -1 }}
                                whileTap={{ scale: 0.97 }}
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                  <path d="m7 10 5 5 5-5" />
                                  <path d="M12 15V3" />
                                </svg>
                                Download
                              </motion.a>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}

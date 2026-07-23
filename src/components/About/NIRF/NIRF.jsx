import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../../config";
import "./NIRF.css";

const ease = [0.22, 1, 0.36, 1];

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease },
  },
};

export default function NIRF() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openYears, setOpenYears] = useState({});
  const [activeCat, setActiveCat] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/about?populate[nirfDocuments][populate][categories][populate][yearGroups][populate][documents][populate]=*`
        );
        setData(res.data?.nirfDocuments || null);
      } catch (err) {
        console.error("NIRF fetch error:", err);
        setError("Failed to load NIRF data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const categories = data?.categories || [];

  const totalDocs = categories.reduce(
    (sum, cat) =>
      sum +
      cat.yearGroups.reduce((s, yg) => s + yg.documents.length, 0),
    0
  );

  const toggleYear = (key) => {
    setOpenYears((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredCats = activeCat
    ? categories.filter((c) => c.id === activeCat)
    : categories;

  return (
    <section className="nirf">
      <div className="nirf-glow nirf-glow-a" />
      <div className="nirf-glow nirf-glow-b" />

      {/* ─── Hero ─── */}
      <div className="nirf-hero">
        <div className="nirf-hero-shapes">
          <div className="nirf-hero-shape nirf-hero-shape-1" />
          <div className="nirf-hero-shape nirf-hero-shape-2" />
          <div className="nirf-hero-shape nirf-hero-shape-3" />
        </div>
        <motion.span
          className="nirf-hero-tag"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease }}
        >
          RANKINGS & ACCREDITATION
        </motion.span>
        <motion.h1
          className="nirf-hero-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06, ease }}
        >
          National Institutional Ranking Framework
        </motion.h1>
        <motion.div
          className="nirf-hero-rule"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.12, ease }}
        />
        <motion.p
          className="nirf-hero-sub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          Official NIRF rankings, IPR filings, and research publication records
          of the institution.
        </motion.p>
      </div>

      {loading && (
        <div className="nirf-status">
          <div className="nirf-spinner" />
        </div>
      )}

      {error && <p className="nirf-status nirf-err">{error}</p>}

      {!loading && !error && data && (
        <div className="nirf-content">
          {/* ─── Stats Bar ─── */}
          <motion.div
            className="nirf-stats"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease }}
          >
            <div className="nirf-stat">
              <span className="nirf-stat-num">{categories.length}</span>
              <span className="nirf-stat-label">Categories</span>
            </div>
            <div className="nirf-stat-divider" />
            <div className="nirf-stat">
              <span className="nirf-stat-num">{totalDocs}</span>
              <span className="nirf-stat-label">Total Documents</span>
            </div>
            <div className="nirf-stat-divider" />
            <div className="nirf-stat">
              <span className="nirf-stat-num">
                {categories.reduce((s, c) => s + c.yearGroups.length, 0)}
              </span>
              <span className="nirf-stat-label">Year Groups</span>
            </div>
          </motion.div>

          {/* ─── Category Filter Pills ─── */}
          <motion.div
            className="nirf-pills"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease }}
          >
            <button
              className={`nirf-pill ${!activeCat ? "nirf-pill-active" : ""}`}
              onClick={() => setActiveCat(null)}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`nirf-pill ${activeCat === cat.id ? "nirf-pill-active" : ""}`}
                style={{
                  "--pill-color": cat.color,
                  borderColor:
                    activeCat === cat.id ? cat.color : "transparent",
                  background:
                    activeCat === cat.id
                      ? `${cat.color}10`
                      : undefined,
                }}
                onClick={() =>
                  setActiveCat((prev) =>
                    prev === cat.id ? null : cat.id
                  )
                }
              >
                <span
                  className="nirf-pill-dot"
                  style={{ background: cat.color }}
                />
                {cat.name}
              </button>
            ))}
          </motion.div>

          {/* ─── Category Sections ─── */}
          <motion.div
            key={activeCat || "all"}
            className="nirf-categories"
            variants={stagger}
            initial="hidden"
            animate="visible"
          >
            {filteredCats.map((cat) => {
              const catDocCount = cat.yearGroups.reduce(
                (s, yg) => s + yg.documents.length,
                0
              );

              return (
                <motion.div
                  key={cat.id}
                  className="nirf-cat"
                  variants={fadeUp}
                >
                  {/* Category Header */}
                  <div
                    className="nirf-cat-header"
                    style={{ borderLeftColor: cat.color }}
                  >
                    <div
                      className="nirf-cat-icon"
                      style={{
                        background: `${cat.color}14`,
                        color: cat.color,
                      }}
                    >
                      {cat.name === "NIRF" ? (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M18 20V10M12 20V4M6 20v-6" />
                        </svg>
                      ) : cat.name === "IPR" ? (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                      ) : (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                        </svg>
                      )}
                    </div>
                    <div className="nirf-cat-info">
                      <h2 className="nirf-cat-title">{cat.name}</h2>
                      <span className="nirf-cat-count">
                        {catDocCount} document{catDocCount !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>

                  {/* Year Groups */}
                  <div className="nirf-years">
                    {cat.yearGroups.map((yg) => {
                      const yKey = `${cat.id}-${yg.id}`;
                      const isOpen = !!openYears[yKey];

                      return (
                        <div
                          key={yg.id}
                          className={`nirf-year ${isOpen ? "nirf-year-open" : ""}`}
                        >
                          <button
                            className="nirf-year-header"
                            onClick={() => toggleYear(yKey)}
                          >
                            <div
                              className="nirf-year-dot"
                              style={{ background: cat.color }}
                            />
                            <span className="nirf-year-label">{yg.year}</span>
                            <span className="nirf-year-count">
                              {yg.documents.length} file
                              {yg.documents.length !== 1 ? "s" : ""}
                            </span>
                            <div className="nirf-year-toggle">
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                              >
                                <polyline points="6 9 12 15 18 9" />
                              </svg>
                            </div>
                          </button>

                          <div className="nirf-year-body">
                            <div className="nirf-year-inner">
                              <div className="nirf-docs">
                                {yg.documents.map((doc, j) => {
                                  const href = doc.href?.startsWith("http")
                                    ? doc.href
                                    : `${config.BASE_URL}/${doc.href}`;

                                  return (
                                    <motion.a
                                      key={doc.id || j}
                                      className="nirf-doc"
                                      href={href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      initial={{ opacity: 0, y: 8 }}
                                      animate={
                                        isOpen
                                          ? { opacity: 1, y: 0 }
                                          : {}
                                      }
                                      transition={{
                                        duration: 0.3,
                                        delay: j * 0.05,
                                      }}
                                    >
                                      <div
                                        className="nirf-doc-icon"
                                        style={{
                                          background: `${cat.color}0a`,
                                          color: cat.color,
                                        }}
                                      >
                                        <svg
                                          width="20"
                                          height="20"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="1.5"
                                        >
                                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                          <polyline points="14 2 14 8 20 8" />
                                          <line
                                            x1="16"
                                            y1="13"
                                            x2="8"
                                            y2="13"
                                          />
                                          <line
                                            x1="16"
                                            y1="17"
                                            x2="8"
                                            y2="17"
                                          />
                                        </svg>
                                      </div>
                                      <span className="nirf-doc-title">
                                        {doc.title}
                                      </span>
                                      <div className="nirf-doc-action">
                                        <span>View PDF</span>
                                        <svg
                                          width="14"
                                          height="14"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                        >
                                          <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                                          <polyline points="15 3 21 3 21 9" />
                                          <line
                                            x1="10"
                                            y1="14"
                                            x2="21"
                                            y2="3"
                                          />
                                        </svg>
                                      </div>
                                    </motion.a>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      )}
    </section>
  );
}

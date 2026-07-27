import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../config";
import "./ExamTimetable.css";

const ease = [0.22, 1, 0.36, 1];

function extractText(blocks) {
  if (!Array.isArray(blocks)) return [];
  return blocks
    .filter((b) => b.type === "paragraph")
    .map((b) => (b.children || []).map((c) => c.text || "").join("").trim())
    .filter((t) => t.length > 0);
}

export default function ExamTimetable() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [openYears, setOpenYears] = useState({});

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/exam-cell?populate[timetable][populate]=true`
        );
        const json = await res.json();
        setData(json.data || null);
      } catch (e) {
        console.error("ExamCell fetch error:", e);
        setError("Failed to load exam timetable data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const timetable = useMemo(() => {
    const raw = data?.timetable || [];
    return raw
      .map((t) => ({
        id: t.id,
        title: t.title || "",
        description: t.description || "",
        date: t.date || "",
        documentUrl: t.documentUrl || "",
      }))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [data]);

  const years = useMemo(() => {
    const set = new Set();
    timetable.forEach((t) => {
      if (t.date) {
        const y = new Date(t.date).getFullYear();
        if (!isNaN(y)) set.add(y);
      }
    });
    return [...set].sort((a, b) => b - a);
  }, [timetable]);

  const filtered = useMemo(() => {
    return timetable.filter((t) => {
      if (selectedYear && t.date) {
        const y = new Date(t.date).getFullYear();
        if (String(y) !== selectedYear) return false;
      }
      if (dateFrom && t.date) {
        if (new Date(t.date) < new Date(dateFrom)) return false;
      }
      if (dateTo && t.date) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        if (new Date(t.date) > to) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.date && formatDate(t.date).toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [timetable, selectedYear, search, dateFrom, dateTo]);

  const grouped = useMemo(() => {
    const map = {};
    filtered.forEach((t) => {
      const y = t.date ? new Date(t.date).getFullYear() : "Unknown";
      if (!map[y]) map[y] = [];
      map[y].push(t);
    });
    return Object.entries(map).sort(([a], [b]) => Number(b) - Number(a));
  }, [filtered]);

  useEffect(() => {
    if (grouped.length > 0) {
      const initial = {};
      grouped.forEach(([year]) => { initial[year] = true; });
      setOpenYears((prev) => ({ ...initial, ...prev }));
    }
  }, [grouped.length, selectedYear]);

  const toggleYear = (year) => {
    setOpenYears((prev) => ({ ...prev, [year]: !prev[year] }));
  };

  const formatDate = (d) => {
    if (!d) return "";
    const dt = new Date(d);
    if (isNaN(dt)) return d;
    return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  if (loading) {
    return (
      <div className="et-loading">
        <div className="et-spinner" />
        <p>Loading Exam Timetable...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="et-loading">
        <p className="et-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="et">
      {/* ═══════════ HERO ═══════════ */}
      <section className="et-hero">
        <div className="et-hero-bg">
          <div className="et-shape et-shape-1" />
          <div className="et-shape et-shape-2" />
          <div className="et-shape et-shape-3" />
          <div className="et-noise" />
          <div className="et-grid-pattern" />
        </div>
        <div className="et-hero-inner">
          <motion.span
            className="et-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            EXAM CELL
          </motion.span>
          <motion.h1
            className="et-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease }}
          >
            {data?.Title || "Exam Timetable"}
          </motion.h1>
          <motion.div
            className="et-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.14, ease }}
          />
          <motion.p
            className="et-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.22 }}
          >
            Examination Schedules & Time Tables
          </motion.p>
        </div>
      </section>

      {/* ═══════════ TIMETABLE LIST ═══════════ */}
      <section className="et-tt-section">
        <div className="et-container">
          <motion.div
            className="et-section-head"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, ease }}
          >
            <div className="et-section-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <h2 className="et-section-title">Examination Time Tables</h2>
            <p className="et-section-sub">
              {filtered.length} schedule{filtered.length !== 1 ? "s" : ""} available
            </p>
          </motion.div>

          {/* Filters */}
          <div className="et-filters">
            <div className="et-search-wrap">
              <svg className="et-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="et-search"
                placeholder="Search by title, description, or date..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button className="et-search-clear" onClick={() => setSearch("")}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
            <div className="et-date-row">
              <div className="et-date-field">
                <label className="et-date-label">From</label>
                <input
                  type="date"
                  className="et-date-input"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>
              <div className="et-date-field">
                <label className="et-date-label">To</label>
                <input
                  type="date"
                  className="et-date-input"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
              {(dateFrom || dateTo) && (
                <button className="et-date-clear" onClick={() => { setDateFrom(""); setDateTo(""); }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                  Clear Dates
                </button>
              )}
            </div>
            <div className="et-year-pills">
              <button
                className={`et-year-pill ${selectedYear === "" ? "is-active" : ""}`}
                onClick={() => setSelectedYear("")}
              >
                All Years
              </button>
              {years.map((y) => (
                <button
                  key={y}
                  className={`et-year-pill ${selectedYear === String(y) ? "is-active" : ""}`}
                  onClick={() => setSelectedYear(selectedYear === String(y) ? "" : String(y))}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          {/* Grouped entries */}
          {grouped.length === 0 ? (
            <div className="et-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <p>No timetables found matching your search.</p>
            </div>
          ) : (
            <div className="et-tt-groups">
              {grouped.map(([year, entries]) => (
                <motion.div
                  key={year}
                  className="et-year-group"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, ease }}
                >
                  <button
                    className={`et-year-header ${openYears[year] ? "is-open" : ""}`}
                    onClick={() => toggleYear(year)}
                  >
                    <div className="et-year-header-left">
                      <span className="et-year-badge">{year}</span>
                      <span className="et-year-count">{entries.length} schedule{entries.length !== 1 ? "s" : ""}</span>
                    </div>
                    <span className="et-year-chevron">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {openYears[year] && (
                      <motion.div
                        key="content"
                        className="et-year-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="et-tt-list">
                          {entries.map((t, idx) => (
                            <motion.div
                              key={t.id}
                              className="et-tt-card"
                              initial={{ opacity: 0, y: 16 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.35, delay: idx * 0.04, ease }}
                            >
                              <div className="et-tt-dot-1" />
                              <div className="et-tt-dot-2" />
                              <div className="et-tt-dot-3" />
                              <div className="et-tt-card-inner">
                                <div className="et-tt-left">
                                  <div className="et-tt-date-badge">
                                    <span className="et-tt-day">{formatDate(t.date).split(" ")[0]}</span>
                                    <span className="et-tt-month-year">{formatDate(t.date).split(" ").slice(1).join(" ")}</span>
                                  </div>
                                </div>
                                <div className="et-tt-center">
                                  <h3 className="et-tt-title">{t.title}</h3>
                                  {t.description && t.description !== t.title && (
                                    <p className="et-tt-desc">{t.description}</p>
                                  )}
                                </div>
                                <div className="et-tt-right">
                                  {t.documentUrl && (
                                    <a
                                      href={t.documentUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="et-tt-pdf-btn"
                                    >
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                        <line x1="12" y1="18" x2="12" y2="12" />
                                        <polyline points="9 15 12 18 15 15" />
                                      </svg>
                                      <span>View PDF</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

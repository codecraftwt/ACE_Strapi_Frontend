import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import config from "../../../config";
import PdfViewer from "../../common/PdfViewer/PdfViewer";
import "../../common/SharedButtons/SharedButtons.css";
import "./ExamTimetable.css";

const ease = [0.22, 1, 0.36, 1];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function ExamTimetable() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState("desc");
  const [preview, setPreview] = useState(null);
  const PER_PAGE = 10;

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

  const items = useMemo(() => {
    const raw = data?.timetable || [];
    return raw
      .map((t) => ({
        id: t.id,
        title: t.title || "",
        description: t.description || "",
        date: t.date || "",
        fileUrl: t.documentUrl || "",
      }))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [data]);

  const years = useMemo(() => {
    const set = new Set();
    items.forEach((t) => {
      if (t.date) {
        const y = new Date(t.date).getFullYear();
        if (!isNaN(y)) set.add(y);
      }
    });
    return [...set].sort((a, b) => b - a);
  }, [items]);

  const formatDate = (d) => {
    if (!d) return "";
    const dt = new Date(d);
    if (isNaN(dt)) return d;
    return dt.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const filtered = useMemo(() => {
    return items.filter((t) => {
      if (selectedYear && t.date) {
        const y = new Date(t.date).getFullYear();
        if (String(y) !== selectedYear) return false;
      }
      if (selectedMonth && t.date) {
        const m = new Date(t.date).getMonth();
        if (MONTHS[m] !== selectedMonth) return false;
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
  }, [items, selectedYear, selectedMonth, search]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    if (sortOrder === "asc") {
      arr.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else {
      arr.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    return arr;
  }, [filtered, sortOrder]);

  const totalPages = Math.ceil(sorted.length / PER_PAGE);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return sorted.slice(start, start + PER_PAGE);
  }, [sorted, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedYear, selectedMonth, sortOrder]);

  const clearFilters = () => {
    setSearch("");
    setSelectedYear("");
    setSelectedMonth("");
  };

  const hasActiveFilters = search || selectedYear || selectedMonth;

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

      {/* ═══════════ TIMETABLE TABLE ═══════════ */}
      <section className="et-notice-section">
        <div className="et-container">
          {/* ═══ Toolbar ═══ */}
          <motion.div
            className="et-toolbar"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, ease }}
          >
            <div className="et-toolbar-top">
              <div className="et-search-wrap">
                <svg
                  className="et-search-icon"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  className="et-search"
                  placeholder="Search timetables..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    className="et-search-clear"
                    onClick={() => setSearch("")}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="et-toolbar-right">
                <span className="et-result-count">
                  {sorted.length} schedule{sorted.length !== 1 ? "s" : ""}
                </span>
                {totalPages > 1 && (
                  <div className="et-pagination">
                    <button
                      className="et-page-btn"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                    <span className="et-page-info">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      className="et-page-btn"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => p + 1)}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="et-toolbar-bottom">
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
                    onClick={() =>
                      setSelectedYear(selectedYear === String(y) ? "" : String(y))
                    }
                  >
                    {y}
                  </button>
                ))}
              </div>

              <div className="et-toolbar-controls">
                <select
                  className="et-month-select"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                >
                  <option value="">All Months</option>
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>

                <button
                  className="et-sort-btn"
                  onClick={() => setSortOrder((p) => (p === "desc" ? "asc" : "desc"))}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      transform: sortOrder === "asc" ? "rotate(180deg)" : "none",
                      transition: "transform 0.3s ease",
                    }}
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <polyline points="19 12 12 19 5 12" />
                  </svg>
                  {sortOrder === "desc" ? "Newest" : "Oldest"}
                </button>

                {hasActiveFilters && (
                  <button className="et-clear-all" onClick={clearFilters}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                    Clear
                  </button>
                )}
              </div>
            </div>
          </motion.div>

          {/* ═══ Table ═══ */}
          {sorted.length === 0 ? (
            <div className="et-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <p>No timetables found matching your filters.</p>
            </div>
          ) : (
            <motion.div
              className="et-table-wrap"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, ease }}
            >
              <div className="et-table-head">
                <span className="et-th et-th-num">#</span>
                <span className="et-th et-th-date">Date</span>
                <span className="et-th et-th-title">Title / Description</span>
                <span className="et-th et-th-action">Action</span>
              </div>
              <div className="et-table-body">
                {paginated.map((t, idx) => (
                  <motion.div
                    key={t.id}
                    className="et-table-row"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.025, ease }}
                  >
                    <div className="et-td et-td-num">
                      {(currentPage - 1) * PER_PAGE + idx + 1}
                    </div>
                    <div className="et-td et-td-date">
                      <span className="et-date-badge">
                        <span className="et-date-day">
                          {new Date(t.date).getDate()}
                        </span>
                        <span className="et-date-month">
                          {new Date(t.date).toLocaleDateString("en-US", { month: "short" })}
                        </span>
                        <span className="et-date-year">
                          {new Date(t.date).getFullYear()}
                        </span>
                      </span>
                    </div>
                    <div className="et-td et-td-title">
                      <h3 className="et-row-title">{t.title}</h3>
                      {t.description && t.description !== t.title && (
                        <p className="et-row-desc">{t.description}</p>
                      )}
                    </div>
                    <div className="et-td et-td-action">
                      {t.fileUrl && (
                        <button
                          className="btn-skew"
                          onClick={() => setPreview({ url: t.fileUrl, title: t.title })}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          <span>View</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      <PdfViewer
        url={preview?.url}
        title={preview?.title}
        onClose={() => setPreview(null)}
      />
    </div>
  );
}

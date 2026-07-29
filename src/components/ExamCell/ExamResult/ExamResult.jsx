import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import config from "../../../config";
import PdfViewer from "../../common/PdfViewer/PdfViewer";
import "../../common/SharedButtons/SharedButtons.css";
import "./ExamResult.css";

const ease = [0.22, 1, 0.36, 1];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function ExamResult() {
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
          `${config.BASE_URL}/api/exam-cell?populate[examResults][populate]=true`
        );
        const json = await res.json();
        setData(json.data || null);
      } catch (e) {
        console.error("ExamCell fetch error:", e);
        setError("Failed to load exam results.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const notices = useMemo(() => {
    const raw = data?.examResults || [];
    return raw
      .map((n) => ({
        id: n.id,
        title: n.title || "",
        description: n.description || "",
        date: n.date || "",
        fileUrl: n.fileUrl || "",
      }))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [data]);

  const years = useMemo(() => {
    const set = new Set();
    notices.forEach((n) => {
      if (n.date) {
        const y = new Date(n.date).getFullYear();
        if (!isNaN(y)) set.add(y);
      }
    });
    return [...set].sort((a, b) => b - a);
  }, [notices]);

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
    return notices.filter((n) => {
      if (selectedYear && n.date) {
        const y = new Date(n.date).getFullYear();
        if (String(y) !== selectedYear) return false;
      }
      if (selectedMonth && n.date) {
        const m = new Date(n.date).getMonth();
        if (MONTHS[m] !== selectedMonth) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        return (
          n.title.toLowerCase().includes(q) ||
          n.description.toLowerCase().includes(q) ||
          (n.date && formatDate(n.date).toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [notices, selectedYear, selectedMonth, search]);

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
      <div className="er-loading">
        <div className="er-spinner" />
        <p>Loading Exam Results...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="er-loading">
        <p className="er-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="er">
      {/* ═══════════ HERO ═══════════ */}
      <section className="er-hero">
        <div className="er-hero-bg">
          <div className="er-shape er-shape-1" />
          <div className="er-shape er-shape-2" />
          <div className="er-shape er-shape-3" />
          <div className="er-noise" />
          <div className="er-grid-pattern" />
        </div>
        <div className="er-hero-inner">
          <motion.span
            className="er-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            EXAM CELL
          </motion.span>
          <motion.h1
            className="er-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease }}
          >
            {data?.Title || "Exam Results"}
          </motion.h1>
          <motion.div
            className="er-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.14, ease }}
          />
          <motion.p
            className="er-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.22 }}
          >
            Academic Results & Grade Sheets
          </motion.p>
        </div>
      </section>

      {/* ═══════════ RESULT TABLE ═══════════ */}
      <section className="er-notice-section">
        <div className="er-container">
          {/* ═══ Toolbar ═══ */}
          <motion.div
            className="er-toolbar"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, ease }}
          >
            <div className="er-toolbar-top">
              <div className="er-search-wrap">
                <svg
                  className="er-search-icon"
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
                  className="er-search"
                  placeholder="Search results..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    className="er-search-clear"
                    onClick={() => setSearch("")}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="er-toolbar-right">
                <span className="er-result-count">
                  {sorted.length} result{sorted.length !== 1 ? "s" : ""}
                </span>
                {totalPages > 1 && (
                  <div className="er-pagination">
                    <button
                      className="er-page-btn"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                    <span className="er-page-info">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      className="er-page-btn"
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

            <div className="er-toolbar-bottom">
              <div className="er-year-pills">
                <button
                  className={`er-year-pill ${selectedYear === "" ? "is-active" : ""}`}
                  onClick={() => setSelectedYear("")}
                >
                  All Years
                </button>
                {years.map((y) => (
                  <button
                    key={y}
                    className={`er-year-pill ${selectedYear === String(y) ? "is-active" : ""}`}
                    onClick={() =>
                      setSelectedYear(selectedYear === String(y) ? "" : String(y))
                    }
                  >
                    {y}
                  </button>
                ))}
              </div>

              <div className="er-toolbar-controls">
                <select
                  className="er-month-select"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                >
                  <option value="">All Months</option>
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>

                <button
                  className="er-sort-btn"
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
                  <button className="er-clear-all" onClick={clearFilters}>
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
            <div className="er-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <p>No results found matching your filters.</p>
            </div>
          ) : (
            <motion.div
              className="er-table-wrap"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, ease }}
            >
              <div className="er-table-head">
                <span className="er-th er-th-num">#</span>
                <span className="er-th er-th-date">Date</span>
                <span className="er-th er-th-title">Title / Description</span>
                <span className="er-th er-th-action">Action</span>
              </div>
              <div className="er-table-body">
                {paginated.map((n, idx) => (
                  <motion.div
                    key={n.id}
                    className="er-table-row"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.025, ease }}
                  >
                    <div className="er-td er-td-num">
                      {(currentPage - 1) * PER_PAGE + idx + 1}
                    </div>
                    <div className="er-td er-td-date">
                      <span className="er-date-badge">
                        <span className="er-date-day">
                          {new Date(n.date).getDate()}
                        </span>
                        <span className="er-date-month">
                          {new Date(n.date).toLocaleDateString("en-US", { month: "short" })}
                        </span>
                        <span className="er-date-year">
                          {new Date(n.date).getFullYear()}
                        </span>
                      </span>
                    </div>
                    <div className="er-td er-td-title">
                      <h3 className="er-row-title">{n.title}</h3>
                      {n.description && n.description !== n.title && (
                        <p className="er-row-desc">{n.description}</p>
                      )}
                    </div>
                    <div className="er-td er-td-action">
                      {n.fileUrl && (
                        <button
                          className="btn-skew"
                          onClick={() => setPreview({ url: n.fileUrl, title: n.title })}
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

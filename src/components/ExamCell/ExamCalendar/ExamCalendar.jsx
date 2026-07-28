import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import config from "../../../config";
import PdfViewer from "../../common/PdfViewer/PdfViewer";
import "../../common/SharedButtons/SharedButtons.css";
import "./ExamCalendar.css";

const ease = [0.22, 1, 0.36, 1];

export default function ExamCalendar() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activePdf, setActivePdf] = useState(null);
  const PER_PAGE = 10;

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/exam-cell?populate[examCalendar][populate][YearGroup][populate]=*`
        );
        const json = await res.json();
        setData(json.data || null);
      } catch (e) {
        console.error("ExamCell fetch error:", e);
        setError("Failed to load exam calendar data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const files = useMemo(() => {
    const groups = data?.examCalendar?.YearGroup || [];
    const flat = [];
    groups.forEach((g) => {
      (g.Filedata || []).forEach((f) => {
        flat.push({
          id: f.id,
          year: g.Year || "",
          title: f.Title || "",
          link: f.Link || "",
        });
      });
    });
    return flat;
  }, [data]);

  const years = useMemo(() => {
    const set = new Set();
    files.forEach((f) => { if (f.year) set.add(f.year); });
    return [...set];
  }, [files]);

  const filtered = useMemo(() => {
    return files.filter((f) => {
      if (selectedYear && f.year !== selectedYear) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          f.title.toLowerCase().includes(q) ||
          f.year.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [files, selectedYear, search]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return filtered.slice(start, start + PER_PAGE);
  }, [filtered, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedYear]);

  const clearFilters = () => {
    setSearch("");
    setSelectedYear("");
  };

  const hasActiveFilters = search || selectedYear;

  if (loading) {
    return (
      <div className="ecal-loading">
        <div className="ecal-spinner" />
        <p>Loading Exam Calendar...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ecal-loading">
        <p className="ecal-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="ecal">
      <section className="ecal-hero">
        <div className="ecal-hero-bg">
          <div className="ecal-shape ecal-shape-1" />
          <div className="ecal-shape ecal-shape-2" />
          <div className="ecal-shape ecal-shape-3" />
          <div className="ecal-noise" />
          <div className="ecal-grid-pattern" />
        </div>
        <div className="ecal-hero-inner">
          <motion.span
            className="ecal-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            EXAM CELL
          </motion.span>
          <motion.h1
            className="ecal-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease }}
          >
            {data?.Title || "Exam Calendar"}
          </motion.h1>
          <motion.div
            className="ecal-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.14, ease }}
          />
          <motion.p
            className="ecal-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.22 }}
          >
            Academic Year Examination Schedules
          </motion.p>
        </div>
      </section>

      <section className="ecal-section">
        <div className="ecal-container">
          <motion.div
            className="ecal-toolbar"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, ease }}
          >
            <div className="ecal-toolbar-top">
              <div className="ecal-search-wrap">
                <svg className="ecal-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  className="ecal-search"
                  placeholder="Search calendar..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button className="ecal-search-clear" onClick={() => setSearch("")}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>
              <div className="ecal-toolbar-right">
                <span className="ecal-result-count">
                  {filtered.length} file{filtered.length !== 1 ? "s" : ""}
                </span>
                {totalPages > 1 && (
                  <div className="ecal-pagination">
                    <button className="ecal-page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                    <span className="ecal-page-info">{currentPage} / {totalPages}</span>
                    <button className="ecal-page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="ecal-toolbar-bottom">
              <div className="ecal-year-pills">
                <button
                  className={`ecal-year-pill ${selectedYear === "" ? "is-active" : ""}`}
                  onClick={() => setSelectedYear("")}
                >
                  All Years
                </button>
                {years.map((y) => (
                  <button
                    key={y}
                    className={`ecal-year-pill ${selectedYear === y ? "is-active" : ""}`}
                    onClick={() => setSelectedYear(selectedYear === y ? "" : y)}
                  >
                    {y}
                  </button>
                ))}
              </div>
              {hasActiveFilters && (
                <button className="ecal-clear-all" onClick={clearFilters}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                  Clear
                </button>
              )}
            </div>
          </motion.div>

          {filtered.length === 0 ? (
            <div className="ecal-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <p>No calendar files found matching your filters.</p>
            </div>
          ) : (
            <motion.div
              className="ecal-table-wrap"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, ease }}
            >
              <div className="ecal-table-head">
                <span className="ecal-th ecal-th-num">#</span>
                <span className="ecal-th ecal-th-year">Year</span>
                <span className="ecal-th ecal-th-title">Title</span>
                <span className="ecal-th ecal-th-action">Action</span>
              </div>
              <div className="ecal-table-body">
                {paginated.map((f, idx) => (
                  <motion.div
                    key={f.id}
                    className="ecal-table-row"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.025, ease }}
                  >
                    <div className="ecal-td ecal-td-num">
                      {(currentPage - 1) * PER_PAGE + idx + 1}
                    </div>
                    <div className="ecal-td ecal-td-year">
                      <span className="ecal-year-badge">{f.year}</span>
                    </div>
                    <div className="ecal-td ecal-td-title">
                      <h3 className="ecal-row-title">{f.title}</h3>
                    </div>
                    <div className="ecal-td ecal-td-action">
                      {f.link && (
                        <button
                          className="btn-skew"
                          onClick={() => setActivePdf(f)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="12" y1="18" x2="12" y2="12" />
                            <polyline points="9 15 12 18 15 15" />
                          </svg>
                          <span>View PDF</span>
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
        url={activePdf?.link}
        title={activePdf?.title}
        onClose={() => setActivePdf(null)}
      />
    </div>
  );
}

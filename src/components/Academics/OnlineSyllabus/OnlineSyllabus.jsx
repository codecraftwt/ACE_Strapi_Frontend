import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./OnlineSyllabus.css";

const ease = [0.22, 1, 0.36, 1];

const SCHEMES = ["2023[NEP-2020]", "2021 Cycle-2", "2017 Cycle -1"];
const LEVELS = ["B.Tech", "M.Tech"];
const YEARS = ["First Year", "Second Year", "Third Year", "Final Year"];
const PER_PAGE = 5;

export default function OnlineSyllabus() {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [scheme, setScheme] = useState("");
  const [level, setLevel] = useState("");
  const [year, setYear] = useState("");
  const [page, setPage] = useState(1);
  const [expandedBranch, setExpandedBranch] = useState(null);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/academic?populate[onlineSyllabus][populate][branchs][populate]=*`
        );
        const json = await res.json();
        setRawData(json.data?.onlineSyllabus || []);
      } catch (e) {
        console.error("OnlineSyllabus fetch error:", e);
        setError("Failed to load syllabus data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    let entries = rawData;
    if (scheme) entries = entries.filter((e) => e.Sceme?.trim() === scheme);
    if (level) entries = entries.filter((e) => e.AcademicLevel?.trim() === level);
    if (year) entries = entries.filter((e) => e.AcademicYear?.trim() === year);
    return entries;
  }, [rawData, scheme, level, year]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const handleFilter = (setter) => (val) => {
    setter(val);
    setPage(1);
    setExpandedBranch(null);
  };

  const clearFilters = () => {
    setScheme("");
    setLevel("");
    setYear("");
    setPage(1);
    setExpandedBranch(null);
  };

  const toggleBranch = (id) => {
    setExpandedBranch((prev) => (prev === id ? null : id));
  };

  if (loading) {
    return (
      <div className="os-loading">
        <div className="os-spinner" />
        <p>Loading Online Syllabus...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="os-loading">
        <p className="os-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="os">
      {/* PDF Overlay */}
      <AnimatePresence>
        {activePdf && (
          <motion.div
            className="os-pdf-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="os-pdf-bar">
              <button className="os-pdf-back" onClick={() => setActivePdf(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" />
                  <path d="M12 19l-7-7 7-7" />
                </svg>
                Back to Syllabus
              </button>
              <span className="os-pdf-label">{activePdf.title}</span>
            </div>
            <iframe src={activePdf.Link} title={activePdf.title} className="os-pdf-frame" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="os-hero">
        <div className="os-hero-bg">
          <div className="os-shape os-shape-1" />
          <div className="os-shape os-shape-2" />
          <div className="os-shape os-shape-3" />
          <div className="os-grid-overlay" />
        </div>
        <div className="os-hero-inner">
          <motion.span className="os-tag" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
            ACADEMICS
          </motion.span>
          <motion.h1 className="os-hero-title" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.06, ease }}>
            Online Syllabus
          </motion.h1>
          <motion.div className="os-hero-rule" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.55, delay: 0.12, ease }} />
          <motion.p className="os-hero-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.2 }}>
            Browse syllabus and curriculum structure for all programs
          </motion.p>
        </div>
      </section>

      {/* Filters */}
      <section className="os-filter-section">
        <div className="os-container">
          <motion.div className="os-filter-bar" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.25, ease }}>
            <div className="os-filter-group">
              <label className="os-filter-label">Scheme</label>
              <div className="os-select-wrap">
                <select className="os-select" value={scheme} onChange={(e) => handleFilter(setScheme)(e.target.value)}>
                  <option value="">All Schemes</option>
                  {SCHEMES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <svg className="os-select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
              </div>
            </div>
            <div className="os-filter-group">
              <label className="os-filter-label">Academic Level</label>
              <div className="os-select-wrap">
                <select className="os-select" value={level} onChange={(e) => handleFilter(setLevel)(e.target.value)}>
                  <option value="">All Levels</option>
                  {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
                <svg className="os-select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
              </div>
            </div>
            <div className="os-filter-group">
              <label className="os-filter-label">Academic Year</label>
              <div className="os-select-wrap">
                <select className="os-select" value={year} onChange={(e) => handleFilter(setYear)(e.target.value)}>
                  <option value="">All Years</option>
                  {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <svg className="os-select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
              </div>
            </div>
            {(scheme || level || year) && (
              <button className="os-filter-clear" onClick={clearFilters}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                Clear Filters
              </button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Results */}
      <section className="os-content">
        <div className="os-container">
          {filtered.length === 0 ? (
            <div className="os-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--text-muted)", marginBottom: 16 }}>
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <p>No results found for the selected filters.</p>
              <span>Try adjusting your filter criteria.</span>
            </div>
          ) : (
            <>
              {/* Results info bar */}
              <div className="os-results-bar">
                <span className="os-results-count">
                  Showing {((safePage - 1) * PER_PAGE) + 1}–{Math.min(safePage * PER_PAGE, filtered.length)} of {filtered.length} {filtered.length === 1 ? "result" : "results"}
                </span>
              </div>

              {/* Syllabus Entry Cards */}
              <div className="os-entries">
                {paged.map((entry, i) => {
                  const branches = entry.branchs || [];
                  const totalDocs = branches.reduce((sum, b) => sum + (b.structure?.length || 0) + (b.Syllabus?.length || 0), 0);

                  return (
                    <motion.div
                      key={entry.id}
                      className="os-entry"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.08 * i, ease }}
                    >
                      {/* Entry Header */}
                      <div className="os-entry-header">
                        <div className="os-entry-meta">
                          <span className="os-entry-badge os-entry-badge--scheme">{entry.Sceme}</span>
                          <span className="os-entry-badge os-entry-badge--level">{entry.AcademicLevel}</span>
                          <span className="os-entry-badge os-entry-badge--year">{entry.AcademicYear}</span>
                        </div>
                        <div className="os-entry-stats">
                          <span className="os-entry-stat">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
                            {branches.length} {branches.length === 1 ? "branch" : "branches"}
                          </span>
                          <span className="os-entry-stat">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                            {totalDocs} documents
                          </span>
                        </div>
                      </div>

                      {/* Branches */}
                      <div className="os-entry-branches">
                        {branches.map((branch) => {
                          const isExpanded = expandedBranch === `${entry.id}-${branch.id}`;
                          const structures = branch.structure || [];
                          const syllabi = branch.Syllabus || [];

                          return (
                            <div key={branch.id} className={`os-branch ${isExpanded ? "os-branch-open" : ""}`}>
                              <button className="os-branch-trigger" onClick={() => toggleBranch(`${entry.id}-${branch.id}`)}>
                                <div className="os-branch-left">
                                  <div className="os-branch-icon">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
                                  </div>
                                  <span className="os-branch-name">{branch.BranchName}</span>
                                </div>
                                <div className="os-branch-right">
                                  <span className="os-branch-count">{structures.length + syllabi.length} docs</span>
                                  <svg className={`os-branch-chevron ${isExpanded ? "os-branch-chevron-open" : ""}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                                </div>
                              </button>

                              <AnimatePresence>
                                {isExpanded && (
                                  <motion.div
                                    className="os-branch-expand"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease }}
                                  >
                                    <div className="os-branch-content">
                                      {/* Table of documents */}
                                      <div className="os-doc-table">
                                        <div className="os-doc-table-head">
                                          <span className="os-doc-th os-doc-th--type">Type</span>
                                          <span className="os-doc-th os-doc-th--title">Title</span>
                                          <span className="os-doc-th os-doc-th--action">Action</span>
                                        </div>

                                        {structures.map((doc) => (
                                          <div key={doc.id} className="os-doc-row">
                                            <span className="os-doc-td os-doc-td--type">
                                              <span className="os-type-pill os-type-pill--structure">Structure</span>
                                            </span>
                                            <span className="os-doc-td os-doc-td--title" title={doc.Title}>{doc.Title}</span>
                                            <span className="os-doc-td os-doc-td--action">
                                              <button className="os-doc-action" onClick={() => setActivePdf({ title: doc.Title, Link: doc.Link })} title="View PDF">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                                View
                                              </button>
                                              <a className="os-doc-action os-doc-action--dl" href={doc.Link} target="_blank" rel="noopener noreferrer" download title="Download PDF">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                                                Download
                                              </a>
                                            </span>
                                          </div>
                                        ))}

                                        {syllabi.map((doc) => (
                                          <div key={doc.id} className="os-doc-row">
                                            <span className="os-doc-td os-doc-td--type">
                                              <span className="os-type-pill os-type-pill--syllabus">Syllabus</span>
                                            </span>
                                            <span className="os-doc-td os-doc-td--title" title={doc.Title}>{doc.Title}</span>
                                            <span className="os-doc-td os-doc-td--action">
                                              <button className="os-doc-action" onClick={() => setActivePdf({ title: doc.Title, Link: doc.Link })} title="View PDF">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                                View
                                              </button>
                                              <a className="os-doc-action os-doc-action--dl" href={doc.Link} target="_blank" rel="noopener noreferrer" download title="Download PDF">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                                                Download
                                              </a>
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="os-pagination">
                  <button
                    className="os-page-btn os-page-btn--nav"
                    disabled={safePage <= 1}
                    onClick={() => { setPage(safePage - 1); setExpandedBranch(null); window.scrollTo({ top: 400, behavior: "smooth" }); }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                    Prev
                  </button>

                  <div className="os-page-numbers">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                      if (totalPages <= 7 || Math.abs(p - safePage) <= 1 || p === 1 || p === totalPages) {
                        return (
                          <button
                            key={p}
                            className={`os-page-num ${p === safePage ? "os-page-num--active" : ""}`}
                            onClick={() => { setPage(p); setExpandedBranch(null); window.scrollTo({ top: 400, behavior: "smooth" }); }}
                          >
                            {p}
                          </button>
                        );
                      }
                      if (Math.abs(p - safePage) === 2) {
                        return <span key={`dots-${p}`} className="os-page-dots">...</span>;
                      }
                      return null;
                    })}
                  </div>

                  <button
                    className="os-page-btn os-page-btn--nav"
                    disabled={safePage >= totalPages}
                    onClick={() => { setPage(safePage + 1); setExpandedBranch(null); window.scrollTo({ top: 400, behavior: "smooth" }); }}
                  >
                    Next
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./StudentClubs.css";

const ease = [0.22, 1, 0.36, 1];
const PER_PAGE = 10;

export default function StudentClubs() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeYear, setActiveYear] = useState(null);
  const [activePdf, setActivePdf] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/academic?populate[studentClub][populate][yearGroups][populate]=*`
        );
        const json = await res.json();
        setData(json.data?.studentClub || null);
        const groups = json.data?.studentClub?.yearGroups;
        if (groups?.length > 0) setActiveYear(groups[0].academicYear);
      } catch (e) {
        console.error("StudentClubs fetch error:", e);
        setError("Failed to load student clubs data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const yearGroups = data?.yearGroups || [];
  const selectedClubs = yearGroups.find((g) => g.academicYear === activeYear)?.clubs || [];

  const filteredClubs = useMemo(() => {
    if (!search.trim()) return selectedClubs;
    const q = search.toLowerCase();
    return selectedClubs.filter((c) => c.clubName?.toLowerCase().includes(q));
  }, [selectedClubs, search]);

  const totalPages = Math.max(1, Math.ceil(filteredClubs.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedClubs = filteredClubs.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const totalClubsAllYears = yearGroups.reduce((sum, g) => sum + (g.clubs?.length || 0), 0);

  if (loading) {
    return (
      <div className="sc-loading">
        <div className="sc-spinner" />
        <p>Loading Student Clubs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sc-loading">
        <p className="sc-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="sc">
      {/* ═══════════ PDF OVERLAY ═══════════ */}
      <AnimatePresence>
        {activePdf && (
          <motion.div
            className="sc-pdf-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="sc-pdf-glass-bar">
              <button className="sc-pdf-back" onClick={() => setActivePdf(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></svg>
                Back
              </button>
              <div className="sc-pdf-title-group">
                <span className="sc-pdf-title">{activePdf.clubName}</span>
              </div>
              <div className="sc-pdf-actions">
                <a className="sc-pdf-action" href={activePdf.documentPath} target="_blank" rel="noopener noreferrer">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                  New Tab
                </a>
                <a className="sc-pdf-action" href={activePdf.documentPath} download>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                  Download
                </a>
              </div>
            </div>
            <iframe src={activePdf.documentPath} title={activePdf.clubName} className="sc-pdf-frame" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════ HERO ═══════════ */}
      <section className="sc-hero">
        <div className="sc-hero-bg">
          <div className="sc-mesh-gradient" />
          <div className="sc-shape sc-shape-1" />
          <div className="sc-shape sc-shape-2" />
          <div className="sc-shape sc-shape-3" />
          <div className="sc-noise" />
          <div className="sc-grid-pattern" />
        </div>

        <div className="sc-hero-inner">
          <motion.h1
            className="sc-hero-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease }}
          >
            Student Clubs
          </motion.h1>

          <motion.div className="sc-hero-rule" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, delay: 0.15, ease }} />

          <motion.p
            className="sc-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            {data?.aboutDescription
              ? data.aboutDescription.split("\n")[0]
              : "Explore student clubs, activities, and annual reports"}
          </motion.p>

          <motion.div
            className="sc-hero-stat-bar"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35, ease }}
          >
            <div className="sc-hero-stat">
              <span className="sc-hero-stat-num">{totalClubsAllYears}</span>
              <span className="sc-hero-stat-label">Total Clubs</span>
            </div>
            <div className="sc-hero-stat-sep" />
            <div className="sc-hero-stat">
              <span className="sc-hero-stat-num">{yearGroups.length}</span>
              <span className="sc-hero-stat-label">Academic Years</span>
            </div>
            <div className="sc-hero-stat-sep" />
            <div className="sc-hero-stat">
              <span className="sc-hero-stat-num">{selectedClubs.length}</span>
              <span className="sc-hero-stat-label">Clubs This Year</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════ ABOUT ═══════════ */}
      {data?.aboutDescription && (
        <section className="sc-about-section">
          <div className="sc-container">
            <motion.div
              className="sc-about-card"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease }}
            >
              <div className="sc-about-inner">
                <div className="sc-about-accent" />
                <div className="sc-about-body">
                  <div className="sc-about-head">
                    <div className="sc-about-icon">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
                    </div>
                    <h2 className="sc-about-title">About Student Clubs</h2>
                  </div>
                  <p className="sc-about-text">{data.aboutDescription}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ═══════════ CLUBS SECTION ═══════════ */}
      <section className="sc-content">
        <div className="sc-container">

          <div className="sc-controls">
            <div className="sc-year-tabs">
              {yearGroups.map((group) => (
                <button
                  key={group.id}
                  className={`sc-year-pill ${activeYear === group.academicYear ? "sc-year-pill--active" : ""}`}
                  onClick={() => { setActiveYear(group.academicYear); setSearch(""); setPage(1); }}
                >
                  AY {group.academicYear}
                  <span className="sc-year-pill-count">{group.clubs?.length || 0}</span>
                </button>
              ))}
            </div>

            <div className="sc-search-wrap">
              <svg className="sc-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <input
                className="sc-search-input"
                type="text"
                placeholder="Search clubs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button className="sc-search-clear" onClick={() => { setSearch(""); setPage(1); }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                </button>
              )}
            </div>
          </div>

          {/* ═══ Club List ═══ */}
          <div className="sc-list">
            {/* Header row */}
            <div className="sc-list-header">
              <span className="sc-list-h-num">#</span>
              <span className="sc-list-h-name">Club Name</span>
              <span className="sc-list-h-actions">Actions</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeYear + search}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="sc-list-body"
              >
                {filteredClubs.length === 0 ? (
                  <div className="sc-empty">
                    <p>No clubs found{search ? ` matching "${search}"` : ""}.</p>
                  </div>
                ) : (
                  pagedClubs.map((club, idx) => (
                    <motion.div
                      key={club.id}
                      className="sc-list-row"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.03, ease }}
                    >
                      <span className="sc-list-num">{String(club.serialNo).padStart(2, "0")}</span>
                      <span className="sc-list-name">{club.clubName}</span>
                      <div className="sc-list-actions">
                        <button className="sc-list-btn" onClick={() => setActivePdf(club)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                          View
                        </button>
                        <a className="sc-list-btn sc-list-btn--dl" href={club.documentPath} target="_blank" rel="noopener noreferrer" download>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                          Download
                        </a>
                      </div>
                    </motion.div>
                  ))
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ═══ Pagination ═══ */}
          {totalPages > 1 && (
            <div className="sc-pagination">
              <button
                className="sc-page-btn"
                disabled={safePage <= 1}
                onClick={() => { setPage(safePage - 1); window.scrollTo({ top: 400, behavior: "smooth" }); }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                Prev
              </button>

              <div className="sc-page-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                  if (totalPages <= 7 || Math.abs(p - safePage) <= 1 || p === 1 || p === totalPages) {
                    return (
                      <button
                        key={p}
                        className={`sc-page-num ${p === safePage ? "sc-page-num--active" : ""}`}
                        onClick={() => { setPage(p); window.scrollTo({ top: 400, behavior: "smooth" }); }}
                      >
                        {p}
                      </button>
                    );
                  }
                  if (Math.abs(p - safePage) === 2) {
                    return <span key={`dots-${p}`} className="sc-page-dots">...</span>;
                  }
                  return null;
                })}
              </div>

              <button
                className="sc-page-btn"
                disabled={safePage >= totalPages}
                onClick={() => { setPage(safePage + 1); window.scrollTo({ top: 400, behavior: "smooth" }); }}
              >
                Next
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
              </button>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}

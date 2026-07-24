import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./Scholarship.css";

const ease = [0.22, 1, 0.36, 1];
const PAGE_SIZE = 10;
const CAROUSEL_INTERVAL = 4000;

const pageSlide = {
  enter: (dir) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

const carouselSlide = {
  enter: (dir) => ({ x: dir > 0 ? 400 : -400, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -400 : 400, opacity: 0 }),
};

/* ═══ SVG Icons ═══ */
const awardIcon = (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </svg>
);

const filterIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

const searchIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" />
  </svg>
);

const chevronLeft = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const chevronRight = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18l6-6-6-6" />
  </svg>
);

const bookIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
  </svg>
);

const gradCapIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
  </svg>
);

const pauseIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />
  </svg>
);

const playIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="6 3 20 12 6 21" />
  </svg>
);

/* ═══ Type Colors ═══ */
const typeColors = {
  "Scholarship": { bg: "rgba(34,197,94,0.08)", text: "#16a34a" },
  "Freeship": { bg: "rgba(59,130,246,0.08)", text: "#2563eb" },
  "EBC": { bg: "rgba(139,92,246,0.08)", text: "#7c3aed" },
  "Minority (central Govt)": { bg: "rgba(236,72,153,0.08)", text: "#db2777" },
  "Minority (State Govt)": { bg: "rgba(244,114,182,0.08)", text: "#ec4899" },
  "Handicap Scholarship": { bg: "rgba(249,115,22,0.08)", text: "#f97316" },
  "STC PTC": { bg: "rgba(20,184,166,0.08)", text: "#0d9488" },
  "Central Sector Scholarship": { bg: "rgba(99,102,241,0.08)", text: "#6366f1" },
  "J&K Scholarship": { bg: "rgba(245,158,11,0.08)", text: "#d97706" },
};

function getTypeColor(type) {
  return typeColors[type] || { bg: "rgba(100,116,139,0.08)", text: "#64748b" };
}

/* ═══ Loading / Error ═══ */
function Loading() {
  return (
    <div className="sch-loading">
      <div className="sch-loading-spinner" />
      <span>Loading Scholarships...</span>
    </div>
  );
}

function ErrorMsg({ msg }) {
  return <div className="sch-error">{msg}</div>;
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
export default function Scholarship() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState(1);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  /* Carousel state — shows 2 images at a time */
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [carouselDir, setCarouselDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const url = `${config.BASE_URL}/api/admission?populate[scholarship][populate][entries][populate]=*&populate[scholarship][populate][banner][populate]=*`;
    fetch(url)
      .then((r) => { if (!r.ok) throw new Error("Failed to load"); return r.json(); })
      .then((d) => setData(d.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const banners = data?.scholarship?.banner || [];

  /* Auto-advance carousel — steps by 2 */
  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!paused && banners.length > 1) {
      timerRef.current = setInterval(() => {
        setCarouselDir(1);
        setCarouselIdx((prev) => {
          const next = prev + 2;
          return next >= banners.length ? 0 : next;
        });
      }, CAROUSEL_INTERVAL);
    }
  }, [paused, banners.length]);

  useEffect(() => {
    resetTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [resetTimer]);

  const goCarousel = (next) => {
    setCarouselDir(next > carouselIdx ? 1 : -1);
    const clamped = ((next % banners.length) + banners.length) % banners.length;
    setCarouselIdx(clamped);
    resetTimer();
  };

  const togglePause = () => {
    setPaused((p) => !p);
  };

  if (loading) return <div className="sch"><Loading /></div>;
  if (error) return <div className="sch"><ErrorMsg msg={error} /></div>;

  const scholarship = data?.scholarship;
  if (!scholarship) return <div className="sch"><ErrorMsg msg="No scholarship data found." /></div>;

  const entries = scholarship.entries || [];

  /* Extract unique types for filter */
  const types = ["All", ...new Set(entries.map((e) => e.type))];

  /* Filter + Search */
  let filtered = entries;
  if (activeFilter !== "All") {
    filtered = entries.filter((e) => e.type === activeFilter);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (e) =>
        e.category?.toLowerCase().includes(q) ||
        e.incomeLimit?.toLowerCase().includes(q) ||
        e.amountSanction?.toLowerCase().includes(q) ||
        e.type?.toLowerCase().includes(q)
    );
  }

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageItems = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const goPage = (next) => {
    setDir(next > page ? 1 : -1);
    setPage(next);
  };

  const handleFilterChange = (type) => {
    setActiveFilter(type);
    setPage(0);
    setDir(1);
  };

  const handleSearch = (q) => {
    setSearchQuery(q);
    setPage(0);
    setDir(1);
  };

  return (
    <motion.div
      className="sch"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* ═══ HERO ═══ */}
      <div className="sch-hero">
        <div className="sch-hero-bg">
          <div className="sch-shape sch-shape-1" />
          <div className="sch-shape sch-shape-2" />
          <div className="sch-shape sch-shape-3" />
          <div className="sch-grid-bg" />
        </div>
        <div className="sch-hero-inner">
          <motion.div
            className="sch-hero-icon"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease }}
          >
            {awardIcon}
          </motion.div>
          <motion.h1
            className="sch-hero-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease }}
          >
            {scholarship.title}
          </motion.h1>
          <motion.div
            className="sch-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
          />
          <motion.p
            className="sch-hero-sub"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease }}
          >
            Comprehensive guide to government scholarships, freeship, and financial aid programs available for students.
          </motion.p>

          <motion.div
            className="sch-hero-stats"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.35, ease }}
          >
            <div className="sch-hero-stat">
              <span className="sch-hero-stat-num">{entries.length}</span>
              <span className="sch-hero-stat-label">Total Entries</span>
            </div>
            <div className="sch-hero-stat-div" />
            <div className="sch-hero-stat">
              <span className="sch-hero-stat-num">{types.length - 1}</span>
              <span className="sch-hero-stat-label">Categories</span>
            </div>
            <div className="sch-hero-stat-div" />
            <div className="sch-hero-stat">
              <span className="sch-hero-stat-num">{banners.length}</span>
              <span className="sch-hero-stat-label">References</span>
            </div>
          </motion.div>
        </div>

        <motion.div className="sch-float sch-float-1" animate={{ y: [0, -8, 0], rotate: [0, 3, -3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>{bookIcon}</motion.div>
        <motion.div className="sch-float sch-float-2" animate={{ y: [0, 10, 0], rotate: [0, -4, 4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}>{gradCapIcon}</motion.div>
      </div>

      {/* ═══ TABLE SECTION — FIRST ═══ */}
      <div className="sch-body">
        <div className="sch-container">
          <motion.span
            className="sch-tag"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease }}
          >
            SCHOLARSHIP DETAILS
          </motion.span>
          <motion.h2
            className="sch-section-title"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.05, ease }}
          >
            Government Scholarships & Freeship
          </motion.h2>

          {/* Search + Filter */}
          <motion.div
            className="sch-toolbar"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1, ease }}
          >
            <div className="sch-search">
              {searchIcon}
              <input
                type="text"
                placeholder="Search categories, limits..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="sch-search-input"
              />
            </div>
            <div className="sch-filter-pills">
              {types.map((type) => (
                <button
                  key={type}
                  className={`sch-pill ${activeFilter === type ? "sch-pill-active" : ""}`}
                  onClick={() => handleFilterChange(type)}
                >
                  {type === "All" && filterIcon}
                  <span>{type}</span>
                  {type !== "All" && (
                    <span className="sch-pill-count">
                      {entries.filter((e) => e.type === type).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Results Info */}
          <div className="sch-results-info">
            <span>Showing {filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
            {activeFilter !== "All" && (
              <button className="sch-clear-filter" onClick={() => handleFilterChange("All")}>
                Clear filter
              </button>
            )}
          </div>

          {/* Table */}
          <motion.div
            className="sch-table-wrap"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15, ease }}
          >
            <table className="sch-table">
              <thead>
                <tr>
                  <th className="sch-th-num">#</th>
                  <th className="sch-th-type">Type</th>
                  <th className="sch-th-category">Category</th>
                  <th className="sch-th-income">Income Limit</th>
                  <th className="sch-th-amount">Amount Sanctioned</th>
                </tr>
              </thead>
            </table>

            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={`${page}-${activeFilter}-${searchQuery}`}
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
                <table className="sch-table">
                  <tbody>
                    {pageItems.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="sch-empty-row">
                          No scholarship entries found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      pageItems.map((entry, i) => {
                        const tc = getTypeColor(entry.type);
                        return (
                          <tr key={entry.id || `${page}-${i}`}>
                            <td className="sch-td-num">
                              <span className="sch-num-badge">
                                {String(page * PAGE_SIZE + i + 1).padStart(2, "0")}
                              </span>
                            </td>
                            <td className="sch-td-type">
                              <span className="sch-type-badge" style={{ background: tc.bg, color: tc.text }}>
                                {entry.type}
                              </span>
                            </td>
                            <td className="sch-td-category">
                              <span className="sch-category-text">{entry.category}</span>
                            </td>
                            <td className="sch-td-income">
                              <span className="sch-income-text">{entry.incomeLimit}</span>
                            </td>
                            <td className="sch-td-amount">
                              <span className="sch-amount-text">{entry.amountSanction}</span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <motion.div
              className="sch-pagination"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3, ease }}
            >
              <button
                className="sch-page-btn"
                disabled={page === 0}
                onClick={() => goPage(page - 1)}
              >
                {chevronLeft}
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  className={`sch-page-dot ${i === page ? "sch-page-active" : ""}`}
                  onClick={() => { setDir(i > page ? 1 : -1); setPage(i); }}
                >
                  <span>{i + 1}</span>
                </button>
              ))}
              <button
                className="sch-page-btn"
                disabled={page === totalPages - 1}
                onClick={() => goPage(page + 1)}
              >
                {chevronRight}
              </button>
              <span className="sch-page-info">
                Page {page + 1} of {totalPages}
              </span>
            </motion.div>
          )}
        </div>
      </div>

      {/* ═══ CAROUSEL SECTION — BELOW TABLE ═══ */}
      {banners.length > 0 && (
        <div className="sch-carousel-section">
          <div className="sch-container">
            <motion.span
              className="sch-tag"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease }}
            >
              REFERENCE MATERIAL
            </motion.span>
            <motion.h2
              className="sch-section-title"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.05, ease }}
            >
              Scholarship Documents
            </motion.h2>

            <motion.div
              className="sch-carousel"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1, ease }}
            >
              {/* Left Arrow */}
              <button
                className="sch-carousel-btn sch-carousel-prev"
                onClick={() => goCarousel(carouselIdx - 2)}
                aria-label="Previous"
              >
                {chevronLeft}
              </button>

              {/* Image Viewport — shows 2 images */}
              <div className="sch-carousel-viewport">
                <AnimatePresence mode="wait" custom={carouselDir}>
                  <motion.div
                    key={carouselIdx}
                    custom={carouselDir}
                    variants={carouselSlide}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.2 },
                    }}
                    className="sch-carousel-pair"
                  >
                    <div className="sch-carousel-slot">
                      <img
                        src={`${config.BASE_URL}${banners[carouselIdx].formats?.large?.url || banners[carouselIdx].formats?.medium?.url || banners[carouselIdx].url}`}
                        alt={banners[carouselIdx].name || "Scholarship Document"}
                        className="sch-carousel-img"
                      />
                    </div>
                    {banners[carouselIdx + 1] && (
                      <div className="sch-carousel-slot">
                        <img
                          src={`${config.BASE_URL}${banners[carouselIdx + 1].formats?.large?.url || banners[carouselIdx + 1].formats?.medium?.url || banners[carouselIdx + 1].url}`}
                          alt={banners[carouselIdx + 1].name || "Scholarship Document"}
                          className="sch-carousel-img"
                        />
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Arrow */}
              <button
                className="sch-carousel-btn sch-carousel-next"
                onClick={() => goCarousel(carouselIdx + 2)}
                aria-label="Next"
              >
                {chevronRight}
              </button>
            </motion.div>

            {/* Carousel Controls */}
            <div className="sch-carousel-controls">
              {/* Dots — one per pair */}
              <div className="sch-carousel-dots">
                {Array.from({ length: Math.ceil(banners.length / 2) }, (_, i) => {
                  const pairStart = i * 2;
                  return (
                    <button
                      key={i}
                      className={`sch-carousel-dot ${carouselIdx === pairStart ? "sch-carousel-dot-active" : ""}`}
                      onClick={() => { setCarouselDir(pairStart > carouselIdx ? 1 : -1); setCarouselIdx(pairStart); resetTimer(); }}
                      aria-label={`Go to pair ${i + 1}`}
                    />
                  );
                })}
              </div>

              {/* Pause / Play */}
              {banners.length > 1 && (
                <button className="sch-carousel-toggle" onClick={togglePause} aria-label={paused ? "Play" : "Pause"}>
                  {paused ? playIcon : pauseIcon}
                </button>
              )}

              {/* Counter */}
              <span className="sch-carousel-counter">
                {Math.floor(carouselIdx / 2) + 1} / {Math.ceil(banners.length / 2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

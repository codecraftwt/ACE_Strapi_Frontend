import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence, useInView } from "framer-motion";
import config from "../../../config";
import "./NIRF.css";

const ease = [0.22, 1, 0.36, 1];

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.15 },
  },
};

const cardUp = {
  hidden: { opacity: 0, y: 28, scale: 0.97, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease },
  },
};

const slideRight = {
  enter: (d) => ({ x: d > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d) => ({ x: d > 0 ? -60 : 60, opacity: 0 }),
};

const CAT_ICONS = {
  NIRF: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 20V10M12 20V4M6 20v-6" />
    </svg>
  ),
  IPR: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  default: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
};

function StatsBar({ categories, totalDocs }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  const stats = [
    { num: categories.length, label: "Categories", icon: "📂" },
    { num: totalDocs, label: "Total Documents", icon: "📄" },
    {
      num: categories.reduce((s, c) => s + c.yearGroups.length, 0),
      label: "Year Groups",
      icon: "📅",
    },
  ];

  return (
    <motion.div
      ref={ref}
      className="nirf-stats nirf-glass"
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease }}
    >
      {stats.map((s, i) => (
        <div key={i} className="nirf-stat">
          <span className="nirf-stat-icon">{s.icon}</span>
          <motion.span
            className="nirf-stat-num"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.2 + i * 0.1, ease }}
          >
            {s.num}
          </motion.span>
          <span className="nirf-stat-label">{s.label}</span>
        </div>
      ))}
    </motion.div>
  );
}

function FilterPills({ categories, activeCat, setActiveCat }) {
  return (
    <motion.div
      className="nirf-pills"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2, ease }}
    >
      <motion.button
        className={`nirf-pill ${!activeCat ? "nirf-pill-active" : ""}`}
        onClick={() => setActiveCat(null)}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
      >
        All Categories
      </motion.button>
      {categories.map((cat) => (
        <motion.button
          key={cat.id}
          className={`nirf-pill ${activeCat === cat.id ? "nirf-pill-active" : ""}`}
          style={{
            "--pill-color": cat.color,
          }}
          onClick={() =>
            setActiveCat((prev) => (prev === cat.id ? null : cat.id))
          }
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
        >
          <span className="nirf-pill-dot" style={{ background: cat.color }} />
          {cat.name}
        </motion.button>
      ))}
    </motion.div>
  );
}

function CategoryCard({ cat }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [openYears, setOpenYears] = useState({});

  const catDocCount = cat.yearGroups.reduce(
    (s, yg) => s + yg.documents.length,
    0
  );

  const toggleYear = (key) => {
    setOpenYears((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const icon =
    CAT_ICONS[cat.name] || CAT_ICONS.default;

  return (
    <motion.div
      ref={ref}
      className="nirf-cat nirf-glass"
      variants={cardUp}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
    >
      {/* Category Header */}
      <div className="nirf-cat-header">
        <div
          className="nirf-cat-icon"
          style={{
            background: `linear-gradient(135deg, ${cat.color}18, ${cat.color}08)`,
            color: cat.color,
          }}
        >
          {icon}
        </div>
        <div className="nirf-cat-info">
          <h2 className="nirf-cat-title" style={{ color: cat.color }}>
            {cat.name}
          </h2>
          <span className="nirf-cat-count">
            {catDocCount} document{catDocCount !== 1 ? "s" : ""}
          </span>
        </div>
        <div
          className="nirf-cat-badge"
          style={{
            background: `${cat.color}10`,
            color: cat.color,
            borderColor: `${cat.color}25`,
          }}
        >
          {cat.yearGroups.length} Year{cat.yearGroups.length !== 1 ? "s" : ""}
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
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </button>

              <div className="nirf-year-body">
                <div className="nirf-year-inner">
                  <div className="nirf-docs">
                    <AnimatePresence>
                      {isOpen &&
                        yg.documents.map((doc, j) => {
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
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 20 }}
                              transition={{
                                duration: 0.35,
                                delay: j * 0.05,
                                ease,
                              }}
                              whileHover={{
                                y: -2,
                                transition: { duration: 0.2 },
                              }}
                            >
                              <div
                                className="nirf-doc-icon"
                                style={{
                                  background: `linear-gradient(135deg, ${cat.color}12, ${cat.color}05)`,
                                  color: cat.color,
                                }}
                              >
                                <svg
                                  width="18"
                                  height="18"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                  <line x1="16" y1="13" x2="8" y2="13" />
                                  <line x1="16" y1="17" x2="8" y2="17" />
                                </svg>
                              </div>
                              <span className="nirf-doc-title">{doc.title}</span>
                              <div className="nirf-doc-action">
                                <span>View PDF</span>
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                                  <polyline points="15 3 21 3 21 9" />
                                  <line x1="10" y1="14" x2="21" y2="3" />
                                </svg>
                              </div>
                            </motion.a>
                          );
                        })}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default function NIRF() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCat, setActiveCat] = useState(null);
  const [dir, setDir] = useState(1);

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

  const filteredCats = activeCat
    ? categories.filter((c) => c.id === activeCat)
    : categories;

  const handleFilter = (catId) => {
    setDir(catId ? 1 : -1);
    setActiveCat(catId);
  };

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
          <div className="nirf-hero-shape nirf-hero-shape-4" />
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

        {/* Floating decorative icons */}
        <motion.div
          className="nirf-hero-float nirf-hero-float-1"
          animate={{
            y: [0, -8, 0],
            rotate: [0, 3, -3, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M18 20V10M12 20V4M6 20v-6" />
          </svg>
        </motion.div>
        <motion.div
          className="nirf-hero-float nirf-hero-float-2"
          animate={{
            y: [0, 10, 0],
            rotate: [0, -5, 5, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </motion.div>
        <motion.div
          className="nirf-hero-float nirf-hero-float-3"
          animate={{
            y: [0, -6, 0],
            x: [0, 4, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </motion.div>
      </div>

      {loading && (
        <div className="nirf-status">
          <div className="nirf-spinner" />
        </div>
      )}

      {error && <p className="nirf-status nirf-err">{error}</p>}

      {!loading && !error && data && (
        <div className="nirf-content">
          <StatsBar categories={categories} totalDocs={totalDocs} />
          <FilterPills
            categories={categories}
            activeCat={activeCat}
            setActiveCat={handleFilter}
          />

          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={activeCat || "all"}
              className="nirf-categories"
              variants={stagger}
              initial="hidden"
              animate="visible"
              exit="exit"
              custom={dir}
            >
              {filteredCats.map((cat) => (
                <CategoryCard key={cat.id} cat={cat} />
              ))}
            </motion.div>
          </AnimatePresence>

          {!loading && categories.length === 0 && (
            <div className="nirf-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <p>No NIRF documents available.</p>
            </div>
          )}
        </div>
      )}

      {/* Floating action button */}
      <motion.button
        className="nirf-fab"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 1, ease }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 15l-6-6-6 6" />
        </svg>
      </motion.button>
    </section>
  );
}

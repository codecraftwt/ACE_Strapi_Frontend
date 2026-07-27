import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../config";
import "./AdminStaff.css";

const ease = [0.22, 1, 0.36, 1];

function extractText(aboutArr) {
  if (!Array.isArray(aboutArr)) return [];
  return aboutArr
    .filter((block) => block.type === "paragraph")
    .map((block) => (block.children || []).map((c) => c.text || "").join("").trim())
    .filter((t) => t.length > 0);
}

export default function AdminStaff() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [aboutIdx, setAboutIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/exam-cell?populate[DeanPhoto][populate]=true&populate[ExamCell][populate]=*&populate[photos][populate]=true`
        );
        const json = await res.json();
        setData(json.data || null);
      } catch (e) {
        console.error("ExamCell fetch error:", e);
        setError("Failed to load exam cell data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const paragraphs = extractText(data?.About);
  const examCell = data?.ExamCell || [];
  const photos = data?.photos || [];

  const goNext = useCallback(() => {
    if (aboutIdx < paragraphs.length - 1) {
      setDir(1);
      setAboutIdx((i) => i + 1);
    }
  }, [aboutIdx, paragraphs.length]);

  const goPrev = useCallback(() => {
    if (aboutIdx > 0) {
      setDir(-1);
      setAboutIdx((i) => i - 1);
    }
  }, [aboutIdx]);

  if (loading) {
    return (
      <div className="ec-loading">
        <div className="ec-spinner" />
        <p>Loading Exam Cell...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ec-loading">
        <p className="ec-error">{error}</p>
      </div>
    );
  }

  const photoUrl = data?.DeanPhoto?.formats?.large?.url || data?.DeanPhoto?.formats?.medium?.url || data?.DeanPhoto?.url || "";

  return (
    <div className="ec">
      {/* ═══════════ LIGHTBOX ═══════════ */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="ec-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setLightbox(null)}
          >
            <button className="ec-lightbox-close" onClick={() => setLightbox(null)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            <motion.img
              src={`${config.BASE_URL}${lightbox}`}
              className="ec-lightbox-img"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.25, ease }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════ HERO ═══════════ */}
      <section className="ec-hero">
        <div className="ec-hero-bg">
          <div className="ec-shape ec-shape-1" />
          <div className="ec-shape ec-shape-2" />
          <div className="ec-shape ec-shape-3" />
          <div className="ec-noise" />
          <div className="ec-grid-pattern" />
        </div>

        <div className="ec-hero-inner">
          <motion.span
            className="ec-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            EXAM CELL
          </motion.span>

          <motion.h1
            className="ec-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease }}
          >
            {data?.Title || "Exam Cell"}
          </motion.h1>

          <motion.div
            className="ec-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.14, ease }}
          />

          <motion.p
            className="ec-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.22 }}
          >
            Examination &amp; Evaluation Administration
          </motion.p>
        </div>
      </section>

      {/* ═══════════ ABOUT DEAN + SLIDER ═══════════ */}
      {paragraphs.length > 0 && (
        <section className="ec-about-section">
          <div className="ec-container">
            <motion.div
              className="ec-about-card"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease }}
            >
              <div className="ec-about-layout">
                {/* Dean Photo Side */}
                {photoUrl && (
                  <div className="ec-dean-photo-wrap">
                    <div className="ec-dean-photo-frame">
                      <img
                        src={`${config.BASE_URL}${photoUrl}`}
                        alt={data?.DeanName || "Dean"}
                        className="ec-dean-photo"
                      />
                    </div>
                    <div className="ec-dean-info">
                      <span className="ec-dean-name">{data?.DeanName}</span>
                      <span className="ec-dean-designation">{data?.designation}</span>
                    </div>
                  </div>
                )}

                {/* Paragraph Slider */}
                <div className="ec-slider-side">
                  <div className="ec-slider-head">
                    <div className="ec-slider-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                      </svg>
                    </div>
                    <h2 className="ec-slider-title">A Message from the Dean</h2>
                  </div>

                  <div className="ec-slider-viewport">
                    <AnimatePresence mode="wait" custom={dir}>
                      <motion.div
                        key={aboutIdx}
                        custom={dir}
                        initial={(d) => ({ opacity: 0, x: d > 0 ? 60 : -60 })}
                        animate={{ opacity: 1, x: 0 }}
                        exit={(d) => ({ opacity: 0, x: d > 0 ? -60 : 60 })}
                        transition={{ duration: 0.35, ease }}
                        className="ec-slider-text"
                      >
                        {paragraphs[aboutIdx]}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="ec-slider-controls">
                    <button
                      className="ec-slider-btn"
                      onClick={goPrev}
                      disabled={aboutIdx === 0}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                      Prev
                    </button>

                    <div className="ec-slider-dots">
                      {paragraphs.map((_, i) => (
                        <button
                          key={i}
                          className={`ec-slider-dot ${i === aboutIdx ? "ec-slider-dot--active" : ""}`}
                          onClick={() => { setDir(i > aboutIdx ? 1 : -1); setAboutIdx(i); }}
                        />
                      ))}
                    </div>

                    <button
                      className="ec-slider-btn"
                      onClick={goNext}
                      disabled={aboutIdx === paragraphs.length - 1}
                    >
                      Next
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </div>

                  <div className="ec-slider-counter">
                    {aboutIdx + 1} / {paragraphs.length}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ═══════════ PHOTO GALLERY ═══════════ */}
      {photos.length > 0 && (
        <section className="ec-gallery-section">
          <div className="ec-container">
            <motion.div
              className="ec-section-head"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, ease }}
            >
              <div className="ec-section-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <h2 className="ec-section-title">Exam Cell Gallery</h2>
              <p className="ec-section-sub">Moments from the examination process</p>
            </motion.div>

            <div className="ec-gallery-grid">
              {photos.map((photo, idx) => {
                const isVertical = (photo.height || 0) > (photo.width || 0);
                const imgUrl = isVertical
                  ? (photo.formats?.medium?.url || photo.formats?.small?.url || photo.url)
                  : (photo.formats?.large?.url || photo.formats?.medium?.url || photo.url);
                return (
                  <motion.div
                    key={photo.id}
                    className={`ec-gallery-item ${isVertical ? "ec-gallery-item--vertical" : "ec-gallery-item--horizontal"}`}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5, delay: idx * 0.1, ease }}
                    whileHover={{ y: -6 }}
                    onClick={() => setLightbox(imgUrl)}
                  >
                    <div className="ec-gallery-glass">
                      <img
                        src={`${config.BASE_URL}${imgUrl}`}
                        alt={photo.name || "Exam Cell Photo"}
                        className="ec-gallery-img"
                        loading="lazy"
                      />
                      <div className="ec-gallery-overlay">
                        <div className="ec-gallery-zoom">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            <line x1="11" y1="8" x2="11" y2="14" />
                            <line x1="8" y1="11" x2="14" y2="11" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════ TEAM GRID ═══════════ */}
      {examCell.length > 0 && (
        <section className="ec-team-section">
          <div className="ec-container">
            <motion.div
              className="ec-section-head"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, ease }}
            >
              <div className="ec-section-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <h2 className="ec-section-title">Exam Cell Team</h2>
              <p className="ec-section-sub">Administrative staff supporting the examination process</p>
            </motion.div>

            <div className="ec-team-grid">
              {examCell.map((member, idx) => {
                const memberPhoto = member.Photo?.formats?.small?.url || member.Photo?.url || "";
                const initials = (member.Name || "").split(" ").filter(Boolean).slice(-2).map((w) => w[0]).join("").toUpperCase();
                return (
                  <motion.div
                    key={member.id}
                    className="ec-team-card"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: idx * 0.08, ease }}
                  >
                    <div className="ec-team-card-dot ec-team-dot-1" />
                    <div className="ec-team-card-dot ec-team-dot-2" />
                    <div className="ec-team-card-dot ec-team-dot-3" />
                    <div className="ec-team-card-inner">
                      <div className="ec-team-photo-ring">
                        <div className="ec-team-photo">
                          {memberPhoto ? (
                            <img
                              src={`${config.BASE_URL}${memberPhoto}`}
                              alt={member.Name}
                            />
                          ) : (
                            <div className="ec-team-photo-placeholder">{initials}</div>
                          )}
                        </div>
                      </div>
                      <div className="ec-team-info">
                        <h3 className="ec-team-name">{member.Name}</h3>
                        <div className="ec-team-divider" />
                        <p className="ec-team-desig">{member.designation}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

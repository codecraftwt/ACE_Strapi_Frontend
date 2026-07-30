import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineMapPin,
  HiOutlineAcademicCap,
  HiOutlineTrophy,
  HiOutlineClock,
  HiOutlineUserGroup,
  HiOutlineEye,
  HiOutlineArrowLeft,
  HiOutlineStar,
  HiOutlineBriefcase,
  HiOutlinePhoto,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineXMark,
  HiOutlineSparkles,
  HiOutlineLink,
  HiOutlineRectangleStack,
  HiOutlineArrowRight,
  HiOutlinePlay,
  HiOutlinePause,
  HiOutlineRocketLaunch,
  HiOutlineBolt,
  HiOutlineChevronDown,
  HiPlus,
  HiMinus,
} from "react-icons/hi2";
import config from "../../config.js";
import { DepartmentsSkeleton } from "../Loader/Loader";
import "./DepartmentDetail.css";

function extractText(blocks) {
  return (
    blocks
      ?.filter((b) => b.type === "paragraph")
      .map((b) =>
        b.children
          .filter((c) => c.type === "text" && c.text.trim())
          .map((c) => c.text)
          .join("")
      )
      .filter(Boolean)
      .join("\n\n") || ""
  );
}

function extractList(blocks) {
  const items =
    blocks
      ?.filter((b) => b.type === "paragraph")
      .flatMap((b) =>
        b.children
          .filter((c) => c.type === "text")
          .map((c) => c.text)
          .join("")
          .split(/[•\n\r]+|(?:\s*,\s*(?=[A-Z]))/)
          .map((s) => s.replace(/^[\s•\-*,]+|[\s•\-*,]+$/g, "").trim())
          .filter(Boolean)
      ) || [];

  if (items.length === 1 && /[•\n\r,]/.test(items[0])) {
    return items[0]
      .split(/[•\n\r]+|(?:\s*,\s*(?=[A-Z]))/)
      .map((s) => s.replace(/^[\s•\-*,]+|[\s•\-*,]+$/g, "").trim())
      .filter(Boolean);
  }

  return items;
}

const EASE = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const sectionFade = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemFade = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: (i) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.45, delay: (i || 0) * 0.08, ease: EASE },
  }),
};

const bannerSlide = {
  enter: (dir) => ({ x: dir > 0 ? 400 : -400, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -400 : 400, opacity: 0 }),
};

const KEN_BURNS_VARIANTS = [
  { scale: 1.12, x: "2%", y: "1%" },
  { scale: 1.1, x: "-1%", y: "2%" },
  { scale: 1.15, x: "1%", y: "-1%" },
  { scale: 1.08, x: "-2%", y: "1%" },
  { scale: 1.12, x: "1%", y: "2%" },
  { scale: 1.1, x: "-1%", y: "-1%" },
];

function CountUp({ end, duration = 1400 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const counted = useRef(false);

  useEffect(() => {
    if (!ref.current || counted.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          const start = performance.now();
          const step = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(ease * end));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return <span ref={ref}>{count}</span>;
}

export default function DepartmentDetail() {
  const { "*": urlPath } = useParams();
  const deptUrl = urlPath ? `/${urlPath}` : "";
  const [dept, setDept] = useState(null);
  const [deptDocumentId, setDeptDocumentId] = useState(null);
  const [faculties, setFaculties] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [lbIndex, setLbIndex] = useState(0);
  const [vmOpen, setVmOpen] = useState(null);
  const [revIndex, setRevIndex] = useState(0);
  const [cutoffCast, setCutoffCast] = useState("");
  const [activeQuickLink, setActiveQuickLink] = useState(null);
  const [quickLinks, setQuickLinks] = useState([]);
  const [cutoffYear, setCutoffYear] = useState("");
  const [bannerIndex, setBannerIndex] = useState(0);
  const [bannerDir, setBannerDir] = useState(1);
  const [bannerPaused, setBannerPaused] = useState(false);
  const [hodIdx, setHodIdx] = useState(0);
  const [hodDir, setHodDir] = useState(1);
  const [careerOpen, setCareerOpen] = useState(null);

  // ── Hero slider state ───────────────────────────
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const heroResumeTimer = useRef(null);
  const heroIsPausedRef = useRef(false);
  const [, forceHeroUpdate] = useState(0);
  const SLIDE_INTERVAL = 5500;
  const RESUME_DELAY = 8000;
  const FADE_DURATION = 1.2;
  const KEN_BURNS_DURATION = 8;

  // ── Data fetching ────────────────────────────────
  useEffect(() => {
    if (!deptUrl) return;
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/departments?filters[URL][$eq]=${encodeURIComponent(deptUrl)}&populate=*`
        );
        if (res.data?.length) {
          const item = res.data[0];
          setDeptDocumentId(item.documentId);
          setDept({
            id: item.id,
            name: item.deptName || "",
            description: extractText(item.description),
            location: item.location || "",
            headName: item.HeadName || "",
            headPhoto: item.headProfilePhoto
              ? `${config.BASE_URL}${item.headProfilePhoto.url}`
              : null,
            achievements: extractList(item.achievements),
            vision: extractList(item.Department_vision),
            mission: extractList(item.Department_mission),
            courses: (item.courses || []).map((c) => ({
              id: c.id,
              name: c.courseName || "",
              duration: c.duration || "",
              intake: c.intake || "",
              eligibility: c.eligibility || "",
            })),
            cutoffs: (item.cutoffs || []).map((co) => ({
              id: co.id,
              year: co.Year || "",
              cast: co.Cast || "",
              round1: co.Round_1,
              round2: co.Round_2,
              round3: co.Round_3,
            })),
            photos: (item.Photos || []).map((p) => ({
              url: `${config.BASE_URL}${p.url}`,
              alt: p.alternativeText || "",
            })),
            banners: (item.Baners || []).map((b) => ({
              url: `${config.BASE_URL}${b.url}`,
              alt: b.alternativeText || "",
            })),
            careerPerspective: (item.careerPerspective || []).map((cp) => ({
              id: cp.id,
              title: cp.title || "",
              description: cp.desciption || "",
            })),
          });
        } else {
          setNotFound(true);
        }
      } catch {
        setNotFound(true);
      }
    })();
  }, [deptUrl]);

  useEffect(() => {
    if (!deptUrl) return;
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/departments?filters[URL][$eq]=${encodeURIComponent(deptUrl)}&populate[quickLinks][populate]=*`
        );
        if (res.data?.length) {
          const item = res.data[0];
          setQuickLinks(
            (item.quickLinks || []).map((ql) => ({
              id: ql.id,
              name: ql.Name || "",
              link: ql.Link || "",
              subLinks: (ql.subQuickLinks || []).map((sq) => ({
                id: sq.id,
                name: sq.Name || "",
                link: sq.Link || "",
              })),
            }))
          );
        }
      } catch {}
    })();
  }, [deptUrl]);

  useEffect(() => {
    if (!deptDocumentId) return;
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/faculties?populate=*`
        );
        setFaculties(
          (res.data || []).filter((f) => {
            const fDeptId =
              f.department?.documentId || f.department?.id || f.department;
            return String(fDeptId) === String(deptDocumentId);
          })
        );
      } catch {}
    })();
  }, [deptDocumentId]);

  useEffect(() => {
    if (!deptDocumentId) return;
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/testimonials?populate=*`
        );
        if (res.data?.length && dept) {
          setTestimonials(
            res.data
              .filter((t) => {
                const tDeptId =
                  t.department?.documentId || t.department?.id || t.department;
                return String(tDeptId) === String(deptDocumentId);
              })
              .map((t) => ({
                id: t.id,
                name: t.studentName || "",
                company: t.placementCompany || "",
                stars: t.Stars || 0,
                message: extractText(t.message),
                photo: t.Photo
                  ? `${config.BASE_URL}${t.Photo.url}`
                  : null,
              }))
          );
        }
      } catch {}
    })();
  }, [deptDocumentId, dept]);

  // ── Banner auto-slide ─────────────────────────────
  useEffect(() => {
    if (!dept?.banners?.length || dept.banners.length < 2 || bannerPaused) return;
    const maxIndex = Math.max(0, dept.banners.length - 2);
    const timer = setInterval(() => {
      setBannerIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [dept?.banners, bannerPaused]);

  // ── Hero auto-slide (homepage style) ──────────────
  const heroSlides = dept?.photos || [];
  const heroLen = heroSlides.length;

  useEffect(() => {
    if (heroLen < 2 || heroPaused || heroIsPausedRef.current) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroLen);
    }, SLIDE_INTERVAL);
    return () => clearInterval(timer);
  }, [heroLen, heroPaused]);

  const handleHeroPrev = () => {
    setHeroIdx((p) => (p > 0 ? p - 1 : heroLen - 1));
    resumeHeroAutoPlay();
  };
  const handleHeroNext = () => {
    setHeroIdx((p) => (p + 1) % heroLen);
    resumeHeroAutoPlay();
  };
  const handleHeroDot = (i) => {
    setHeroIdx(i);
    resumeHeroAutoPlay();
  };
  const pauseHeroAutoPlay = () => {
    heroIsPausedRef.current = true;
    setHeroPaused(true);
  };
  const resumeHeroAutoPlay = () => {
    if (heroResumeTimer.current) clearTimeout(heroResumeTimer.current);
    heroIsPausedRef.current = false;
    heroResumeTimer.current = setTimeout(() => {
      setHeroPaused(false);
      forceHeroUpdate((n) => n + 1);
    }, RESUME_DELAY);
  };
  const handleHeroMouseLeave = () => {
    if (heroResumeTimer.current) clearTimeout(heroResumeTimer.current);
    heroIsPausedRef.current = false;
    heroResumeTimer.current = setTimeout(() => {
      setHeroPaused(false);
      forceHeroUpdate((n) => n + 1);
    }, RESUME_DELAY);
  };

  // ── Lightbox ──────────────────────────────────────
  const lbIndexRef = useRef(0);

  const handleKeyDown = useCallback(
    (e) => {
      if (!lightbox) return;
      const allPhotos = dept?.photos || [];
      if (allPhotos.length === 0) return;
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowLeft") {
        const i = lbIndexRef.current > 0 ? lbIndexRef.current - 1 : allPhotos.length - 1;
        lbIndexRef.current = i;
        setLbIndex(i);
        setLightbox(allPhotos[i]);
      }
      if (e.key === "ArrowRight") {
        const i = lbIndexRef.current < allPhotos.length - 1 ? lbIndexRef.current + 1 : 0;
        lbIndexRef.current = i;
        setLbIndex(i);
        setLightbox(allPhotos[i]);
      }
    },
    [lightbox, dept]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const openLightbox = (p, i) => {
    lbIndexRef.current = i;
    setLbIndex(i);
    setLightbox(p);
  };
  const prevImage = () => {
    const allPhotos = dept?.photos || [];
    const i = lbIndexRef.current > 0 ? lbIndexRef.current - 1 : allPhotos.length - 1;
    lbIndexRef.current = i;
    setLbIndex(i);
    setLightbox(allPhotos[i]);
  };
  const nextImage = () => {
    const allPhotos = dept?.photos || [];
    const i = lbIndexRef.current < allPhotos.length - 1 ? lbIndexRef.current + 1 : 0;
    lbIndexRef.current = i;
    setLbIndex(i);
    setLightbox(allPhotos[i]);
  };

  if (notFound && !dept) {
    return (
      <div className="dept-not-found">
        <h2>Department Not Found</h2>
        <p>The department you are looking for does not exist.</p>
        <Link to="/" className="dept-not-found-link">Go to Home</Link>
      </div>
    );
  }

  if (!dept) return <DepartmentsSkeleton />;

  const hodRaw = dept.description
    ? dept.description.split(/\n\n+/).filter(Boolean)
    : [];
  const hodParagraphs = [];
  for (let i = 0; i < hodRaw.length; i += 2) {
    hodParagraphs.push(hodRaw.slice(i, i + 2));
  }

  const perPage = 3;
  const totalGalPages = Math.max(1, Math.ceil(dept.photos.length / perPage));
  const galStart = 0;
  const castOptions = [...new Set(dept.cutoffs.map((c) => c.cast).filter(Boolean))].sort();
  const yearOptions = [...new Set(dept.cutoffs.map((c) => c.year).filter(Boolean))].sort((a, b) => b - a);
  const filteredCutoffs = dept.cutoffs.filter((c) => {
    if (cutoffCast && c.cast !== cutoffCast) return false;
    if (cutoffYear && c.year !== cutoffYear) return false;
    return true;
  });

  return (
    <>
      {/* ═══════════════════════════════════════════════════
          DEPARTMENT NAME — above hero slider
         ═══════════════════════════════════════════════════ */}
      <div className="dept-name-bar">
        <div className="container">
          <motion.div
            className="dept-name-bar-row"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
          >
            <Link to="/" className="dept-name-bar-back">
              <HiOutlineArrowLeft />
            </Link>
            <div className="dept-name-bar-text">
              <h1 className="dept-name-bar-title">{dept.name}</h1>
              {dept.location && (
                <div className="dept-name-bar-location">
                  <HiOutlineMapPin />
                  <span>{dept.location}</span>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          HERO SLIDER — Homepage style
         ═══════════════════════════════════════════════════ */}
      {heroLen > 0 ? (
        <section
          className="hero-section dept-hero-section"
          onMouseEnter={pauseHeroAutoPlay}
          onMouseLeave={handleHeroMouseLeave}
        >
          <div className="hero-slides-container">
            <AnimatePresence>
              <motion.div
                key={heroIdx}
                className="hero-slide"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: FADE_DURATION, ease: [0.4, 0, 0.2, 1] }}
              >
                <motion.img
                  src={heroSlides[heroIdx % heroLen].url}
                  alt={heroSlides[heroIdx % heroLen].alt}
                  className="hero-image"
                  draggable={false}
                  animate={KEN_BURNS_VARIANTS[heroIdx % KEN_BURNS_VARIANTS.length]}
                  transition={{ duration: KEN_BURNS_DURATION, ease: [0.25, 0.1, 0.25, 1] }}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="hero-overlay" />
          <div className="hero-vignette" />
          <div className="hero-color-grade" />

          {heroLen > 1 && (
            <>
              <button className="hero-nav-btn hero-nav-prev" onClick={handleHeroPrev} aria-label="Previous slide">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
              </button>
              <button className="hero-nav-btn hero-nav-next" onClick={handleHeroNext} aria-label="Next slide">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
              </button>
            </>
          )}

          {heroLen > 1 && (
            <div className="hero-progress-track">
              {heroSlides.map((_, index) => (
                <button
                  key={index}
                  className={`hero-progress-segment${heroIdx === index ? " active" : ""}${heroIdx > index ? " completed" : ""}`}
                  onClick={() => handleHeroDot(index)}
                  aria-label={`Go to slide ${index + 1}`}
                >
                  <span className="hero-progress-fill" />
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="dept-hero-static">
          <div className="dept-hero-static-bg" />
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          BODY
         ═══════════════════════════════════════════════════ */}
      <section className="dept-body">
        <div className="dept-body-bg-orb dept-body-bg-orb--1" />
        <div className="dept-body-bg-orb dept-body-bg-orb--2" />
        <div className="dept-body-bg-dots" />

        <div className="container">

          {/* ──── HOD — IQAC Slider Panel ────────────── */}
          {(dept.headPhoto || dept.description) && (
            <motion.div
              className="dept-block"
              variants={sectionFade}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
            >
              <div className="dept-section-head">
                <span className="dept-section-bar" />
                <HiOutlineUserGroup />
                <h2 className="dept-section-head--lg">About the Department</h2>
              </div>
              <div className="dept-hod-card">
                {dept.headPhoto && (
                  <motion.div
                    className="dept-hod-left"
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: EASE }}
                  >
                    <div className="dept-hod-photo">
                      <img src={dept.headPhoto} alt={dept.headName} />
                      <div className="dept-hod-photo-glow" />
                    </div>
                    <div className="dept-hod-identity">
                      <h3 className="dept-hod-name">{dept.headName}</h3>
                      <div className="dept-hod-badge">Head of Department</div>
                    </div>
                  </motion.div>
                )}
                <div className="dept-hod-info">
                  {hodParagraphs.length > 0 && (
                    <div className="dept-hod-slider">
                      <div className="dept-hod-slider-head">
                        <HiOutlineUserGroup />
                        <span>About {dept.name}</span>
                      </div>
                      <div className="dept-hod-slider-viewport">
                        <AnimatePresence mode="wait" custom={hodDir}>
                          <motion.div
                            key={hodIdx}
                            custom={hodDir}
                            initial={(d) => ({ opacity: 0, x: d > 0 ? 60 : -60 })}
                            animate={{ opacity: 1, x: 0 }}
                            exit={(d) => ({ opacity: 0, x: d > 0 ? -60 : 60 })}
                            transition={{ duration: 0.35, ease: EASE }}
                            className="dept-hod-slider-text"
                          >
                            {hodParagraphs[hodIdx].map((para, pi) => (
                              <p key={pi} style={{ margin: pi < hodParagraphs[hodIdx].length - 1 ? "0 0 16px" : "0" }}>{para}</p>
                            ))}
                          </motion.div>
                        </AnimatePresence>
                      </div>
                      <div className="dept-hod-slider-controls">
                        <button
                          className="dept-hod-slider-btn"
                          onClick={() => { setHodDir(-1); setHodIdx((i) => Math.max(0, i - 1)); }}
                          disabled={hodIdx === 0}
                        >
                          <HiOutlineChevronLeft /> Prev
                        </button>
                        <div className="dept-hod-slider-dots">
                          {hodParagraphs.map((_, i) => (
                            <button
                              key={i}
                              className={`dept-hod-slider-dot ${i === hodIdx ? "is-active" : ""}`}
                              onClick={() => { setHodDir(i > hodIdx ? 1 : -1); setHodIdx(i); }}
                            />
                          ))}
                        </div>
                        <button
                          className="dept-hod-slider-btn"
                          onClick={() => { setHodDir(1); setHodIdx((i) => Math.min(hodParagraphs.length - 1, i + 1)); }}
                          disabled={hodIdx === hodParagraphs.length - 1}
                        >
                          Next <HiOutlineChevronRight />
                        </button>
                      </div>
                      <div className="dept-hod-slider-counter">
                        {hodIdx + 1} / {hodParagraphs.length}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ──── BANNER CAROUSEL ─────────────────── */}
          {dept.banners.length > 0 && (
            <motion.div
              className="dept-block"
              variants={sectionFade}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
            >
              <div className="dept-section-head">
                <span className="dept-section-bar" />
                <HiOutlinePhoto />
                <h2>Department Banners</h2>
              </div>
              <motion.div
                className="dept-banner-carousel"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                {dept.banners.length > 2 && (
                  <button
                    className="dept-banner-btn dept-banner-prev"
                    onClick={() => {
                      setBannerDir(-1);
                      setBannerIndex((p) => (p > 0 ? p - 1 : dept.banners.length - 2));
                    }}
                  >
                    <HiOutlineChevronLeft />
                  </button>
                )}
                <div className="dept-banner-viewport">
                  <AnimatePresence mode="wait" custom={bannerDir}>
                    <motion.div
                      key={bannerIndex}
                      custom={bannerDir}
                      variants={bannerSlide}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        x: { type: "spring", stiffness: 300, damping: 30 },
                        opacity: { duration: 0.2 },
                      }}
                      className="dept-banner-pair"
                    >
                      <img
                        src={dept.banners[bannerIndex].url}
                        alt={dept.banners[bannerIndex].alt}
                        className="dept-banner-img"
                      />
                      {dept.banners.length > 1 && dept.banners[(bannerIndex + 1) % dept.banners.length] && (
                        <img
                          src={dept.banners[(bannerIndex + 1) % dept.banners.length].url}
                          alt={dept.banners[(bannerIndex + 1) % dept.banners.length].alt}
                          className="dept-banner-img"
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
                {dept.banners.length > 2 && (
                  <button
                    className="dept-banner-btn dept-banner-next"
                    onClick={() => {
                      setBannerDir(1);
                      setBannerIndex((p) => (p < dept.banners.length - 2 ? p + 1 : 0));
                    }}
                  >
                    <HiOutlineChevronRight />
                  </button>
                )}
              </motion.div>
              {dept.banners.length > 2 && (
                <div className="dept-banner-controls">
                  <div className="dept-banner-dots">
                    {dept.banners.slice(0, Math.max(1, dept.banners.length - 1)).map((_, i) => (
                      <button
                        key={i}
                        className={`dept-banner-dot ${i === bannerIndex ? "is-active" : ""}`}
                        onClick={() => {
                          setBannerDir(i > bannerIndex ? 1 : -1);
                          setBannerIndex(i);
                        }}
                      />
                    ))}
                  </div>
                  <button className="dept-banner-toggle" onClick={() => setBannerPaused((p) => !p)}>
                    {bannerPaused ? <HiOutlinePlay /> : <HiOutlinePause />}
                  </button>
                  <span className="dept-banner-counter">{bannerIndex + 1}–{Math.min(bannerIndex + 2, dept.banners.length)} / {dept.banners.length}</span>
                </div>
              )}
            </motion.div>
          )}

          {/* ──── STATS ───────────────────────────── */}
          <motion.div
            className="dept-block"
            variants={sectionFade}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            <div className="dept-section-head">
              <span className="dept-section-bar" />
              <HiOutlineAcademicCap />
              <h2>Department at a Glance</h2>
            </div>
            <motion.div className="dept-stats-grid" variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.div className="dept-stat-card" variants={itemFade}>
                <div className="dept-stat-icon dept-stat-icon--blue"><HiOutlineUserGroup /></div>
                <div className="dept-stat-number"><CountUp end={faculties.length} />+</div>
                <div className="dept-stat-label">Faculty Members</div>
              </motion.div>
              <motion.div className="dept-stat-card" variants={itemFade}>
                <div className="dept-stat-icon dept-stat-icon--orange"><HiOutlineAcademicCap /></div>
                <div className="dept-stat-number"><CountUp end={dept.courses.length} />+</div>
                <div className="dept-stat-label">Courses Offered</div>
              </motion.div>
              <motion.div className="dept-stat-card" variants={itemFade}>
                <div className="dept-stat-icon dept-stat-icon--blue"><HiOutlineTrophy /></div>
                <div className="dept-stat-number"><CountUp end={dept.achievements.length} />+</div>
                <div className="dept-stat-label">Achievements</div>
              </motion.div>
              <motion.div className="dept-stat-card" variants={itemFade}>
                <div className="dept-stat-icon dept-stat-icon--orange"><HiOutlinePhoto /></div>
                <div className="dept-stat-number"><CountUp end={dept.photos.length} />+</div>
                <div className="dept-stat-label">Gallery Photos</div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* ──── VISION & MISSION ─────────────────── */}
          {(dept.vision.length > 0 || dept.mission.length > 0) && (
            <motion.div
              className="dept-block"
              variants={sectionFade}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
            >
              <div className="dept-section-head mt-5">
                <span className="dept-section-bar" />
                <HiOutlineEye />
                <h2>Vision &amp; Mission</h2>
              </div>
              <div className="dept-vm-list">
                {dept.vision.length > 0 && (
                  <div className={`dept-vm-item ${vmOpen === "vision" ? "is-open" : ""}`}>
                    <button className="dept-vm-btn" onClick={() => setVmOpen(vmOpen === "vision" ? null : "vision")}>
                      <span className="dept-vm-btn-label">Vision</span>
                      <span className="dept-vm-btn-icon">{vmOpen === "vision" ? <HiMinus /> : <HiPlus />}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {vmOpen === "vision" && (
                        <motion.div className="dept-vm-content" key="vision" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                          <ul>{dept.vision.map((v, i) => <li key={i}>{v}</li>)}</ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
                {dept.mission.length > 0 && (
                  <div className={`dept-vm-item ${vmOpen === "mission" ? "is-open" : ""}`}>
                    <button className="dept-vm-btn" onClick={() => setVmOpen(vmOpen === "mission" ? null : "mission")}>
                      <span className="dept-vm-btn-label">Mission</span>
                      <span className="dept-vm-btn-icon">{vmOpen === "mission" ? <HiMinus /> : <HiPlus />}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {vmOpen === "mission" && (
                        <motion.div className="dept-vm-content" key="mission" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                          <ul>{dept.mission.map((m, i) => <li key={i}>{m}</li>)}</ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ──── COURSES ─────────────────────────── */}
          <motion.div className="dept-block" variants={sectionFade} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-40px" }}>
            <div className="dept-section-head">
              <span className="dept-section-bar" />
              <HiOutlineAcademicCap />
              <h2>Courses Offered</h2>
            </div>
            {dept.courses.length === 0 ? (
              <p className="dept-empty">No courses listed.</p>
            ) : (
              <div className="dept-courses-wrap">
                <table className="dept-courses-table">
                  <thead>
                    <tr><th>#</th><th>Course Name</th><th>Duration</th><th>Intake</th><th>Eligibility</th></tr>
                  </thead>
                  <tbody>
                    {dept.courses.map((c, i) => (
                      <tr key={c.id}>
                        <td data-label="#">{String(i + 1).padStart(2, "0")}</td>
                        <td data-label="Course Name"><span className="dept-course-name">{c.name}</span></td>
                        <td data-label="Duration"><span className="dept-course-badge">{c.duration}</span></td>
                        <td data-label="Intake">{c.intake}</td>
                        <td data-label="Eligibility"><span className="dept-course-elig-text">{c.eligibility}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>

          {/* ──── FACULTY ─────────────────────────── */}
          <motion.div className="dept-block" variants={sectionFade} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-40px" }}>
            <div className="dept-section-head">
              <span className="dept-section-bar" />
              <HiOutlineUserGroup />
              <h2>Our Faculty</h2>
            </div>
            {faculties.length === 0 ? (
              <p className="dept-empty">No faculty data available.</p>
            ) : (
              <div className="dept-faculty-grid">
                {faculties.map((f) => {
                  const fPhoto = f.Profile_photo?.[0] ? `${config.BASE_URL}${f.Profile_photo[0].url}` : null;
                  const fInitials = (f.Name || "?").split(" ").filter(Boolean).slice(-2).map((w) => w[0]).join("").toUpperCase();
                  return (
                    <motion.div key={f.id} className="dept-faculty-card" variants={itemFade}>
                      <div className="dept-faculty-card-inner">
                        <div className="dept-faculty-front">
                          {fPhoto ? (
                            <img src={fPhoto} alt={f.Name || ""} />
                          ) : (
                            <div className="dept-faculty-photo-placeholder">{fInitials}</div>
                          )}
                        </div>
                        <div className="dept-faculty-back">
                          {fPhoto && (
                            <img src={fPhoto} alt="" className="dept-faculty-back-bg" />
                          )}
                          <div className="dept-faculty-back-content">
                            <h3>{f.Name || "Faculty Member"}</h3>
                            {f.designation && <span className="faculty-designation">{f.designation}</span>}
                            {f.qualification && (
                              <div className="faculty-info">
                                <p className="faculty-label">Qualification</p>
                                <p className="dept-faculty-qualification">{f.qualification}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* ──── ACHIEVEMENTS ────────────────────── */}
          {dept.achievements.length > 0 && (
            <motion.div className="dept-block" variants={sectionFade} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-40px" }}>
              <div className="dept-section-head">
                <span className="dept-section-bar" />
                <HiOutlineTrophy />
                <h2>Achievements</h2>
              </div>
              <div className="dept-ach-zigzag">
                <div className="dept-ach-zz-line" />
                {dept.achievements.map((a, i) => (
                  <div key={i} className="dept-ach-zz-row">
                    {i % 2 === 0 ? (
                      <>
                        <div className="dept-ach-zz-left">
                          <div className="dept-ach-zz-box">
                            <span className="dept-ach-zz-icon"><HiOutlineTrophy /></span>
                            <span>{a}</span>
                          </div>
                          <span className="dept-ach-zz-conn" />
                        </div>
                        <div className="dept-ach-zz-center"><span className="dept-ach-zz-dot" /></div>
                        <div className="dept-ach-zz-right" />
                      </>
                    ) : (
                      <>
                        <div className="dept-ach-zz-left" />
                        <div className="dept-ach-zz-center"><span className="dept-ach-zz-dot" /></div>
                        <div className="dept-ach-zz-right">
                          <span className="dept-ach-zz-conn" />
                          <div className="dept-ach-zz-box">
                            <span className="dept-ach-zz-icon"><HiOutlineTrophy /></span>
                            <span>{a}</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ──── CUTOFFS ─────────────────────────── */}
          <motion.div className="dept-block" variants={sectionFade} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-40px" }}>
            <div className="dept-section-head">
              <span className="dept-section-bar" />
              <HiOutlineClock />
              <h2>Cutoffs</h2>
            </div>
            {dept.cutoffs.length === 0 ? (
              <p className="dept-empty">No cutoff data available.</p>
            ) : (
              <>
                <div className="dept-cutoff-filters">
                  <select value={cutoffCast} onChange={(e) => setCutoffCast(e.target.value)} className="dept-cutoff-select">
                    <option value="">All Castes</option>
                    {castOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={cutoffYear} onChange={(e) => setCutoffYear(e.target.value)} className="dept-cutoff-select">
                    <option value="">All Years</option>
                    {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div className="dept-cutoffs-wrap">
                  <table className="dept-cutoffs-table">
                    <thead>
                      <tr><th>Year</th><th>Category</th><th>Round 1</th><th>Round 2</th><th>Round 3</th></tr>
                    </thead>
                    <tbody>
                      {filteredCutoffs.length === 0 ? (
                        <tr><td colSpan={5} className="dept-empty" style={{ textAlign: "center", padding: "24px" }}>No matching cutoffs found.</td></tr>
                      ) : (
                        filteredCutoffs.map((co) => (
                          <tr key={co.id}>
                            <td data-label="Year">{co.year}</td>
                            <td data-label="Category">{co.cast}</td>
                            <td data-label="Round 1">{co.round1 ?? "-"}</td>
                            <td data-label="Round 2">{co.round2 ?? "-"}</td>
                            <td data-label="Round 3">{co.round3 ?? "-"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </motion.div>

          {/* ──── REVIEWS ─────────────────────────── */}
          <motion.div className="dept-block" variants={sectionFade} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-40px" }}>
            <div className="dept-section-head">
              <span className="dept-section-bar" />
              <HiOutlineStar />
              <h2>Student Reviews</h2>
            </div>
            {testimonials.length === 0 ? (
              <p className="dept-empty">No reviews yet for this department.</p>
            ) : (
              <div className="dept-rev-wrap">
                <button className="dept-rev-arrow dept-rev-arrow--left" onClick={() => setRevIndex((p) => (p > 0 ? p - 1 : testimonials.length - 1))}>
                  <HiOutlineChevronLeft />
                </button>
                <AnimatePresence mode="wait">
                  <motion.div key={revIndex} className="dept-rev-card" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.3 }}>
                    <div className="dept-rev-photo">
                      {testimonials[revIndex].photo ? (
                        <img src={testimonials[revIndex].photo} alt={testimonials[revIndex].name} />
                      ) : (
                        <span>{testimonials[revIndex].name.charAt(0)}</span>
                      )}
                    </div>
                    <div className="dept-rev-stars">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <span key={s} className={`dept-rev-star ${s <= testimonials[revIndex].stars ? "is-filled" : ""}`}>
                          <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z" /></svg>
                        </span>
                      ))}
                    </div>
                    <div className="dept-rev-quote">&ldquo;</div>
                    <p className="dept-rev-text">{testimonials[revIndex].message}</p>
                    <div className="dept-rev-author">
                      <strong>{testimonials[revIndex].name}</strong>
                      {testimonials[revIndex].company && (
                        <span><HiOutlineBriefcase /> Placed at {testimonials[revIndex].company}</span>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
                <button className="dept-rev-arrow dept-rev-arrow--right" onClick={() => setRevIndex((p) => (p < testimonials.length - 1 ? p + 1 : 0))}>
                  <HiOutlineChevronRight />
                </button>
                <div className="dept-rev-counter">{revIndex + 1} / {testimonials.length}</div>
              </div>
            )}
          </motion.div>

          {/* ──── CAREER PERSPECTIVE ───────────────── */}
          {dept.careerPerspective.length > 0 && (
            <motion.div className="dept-block" variants={sectionFade} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-40px" }}>
              <div className="dept-section-head">
                <span className="dept-section-bar" />
                <HiOutlineSparkles />
                <h2>Career Perspective</h2>
              </div>
              <div className="dept-career-list">
                {dept.careerPerspective.map((cp, i) => (
                  <div key={cp.id} className={`dept-career-item ${careerOpen === cp.id ? "is-open" : ""}`}>
                    <button
                      className="dept-career-header"
                      onClick={() => setCareerOpen(careerOpen === cp.id ? null : cp.id)}
                    >
                      <div className="dept-career-header-left">
                        <span className="dept-career-num">{String(i + 1).padStart(2, "0")}</span>
                        <h3 className="dept-career-title">{cp.title}</h3>
                      </div>
                      <span className="dept-career-toggle">
                        {careerOpen === cp.id ? <HiMinus /> : <HiPlus />}
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {careerOpen === cp.id && (
                        <motion.div
                          key="content"
                          className="dept-career-body"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <p className="dept-career-desc">{cp.description}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ──── QUICK LINKS ─────────────────────── */}
          {quickLinks.length > 0 && (
            <motion.div className="dept-block" variants={sectionFade} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-40px" }}>
              <div className="dept-section-head">
                <span className="dept-section-bar" />
                <HiOutlineLink />
                <h2>Quick Links</h2>
              </div>
              <div className="dept-quick-list">
                {quickLinks.map((ql, idx) => (
                  <div key={ql.id} className="dept-quick-parent">
                    <div
                      className="dept-quick-parent-head"
                      onClick={() => {
                        if (ql.subLinks.length > 0) {
                          setActiveQuickLink(ql);
                        } else if (ql.link) {
                          window.open(ql.link, "_blank", "noopener,noreferrer");
                        }
                      }}
                      style={{ cursor: ql.subLinks.length > 0 || ql.link ? "pointer" : "default" }}
                    >
                      <span className="dept-quick-parent-num">{String(idx + 1).padStart(2, "0")}</span>
                      <div className="dept-quick-parent-info">
                        <h4 className="dept-quick-parent-name">
                          {ql.name}
                        </h4>
                        {ql.subLinks.length > 0 && (
                          <span className="dept-quick-parent-count">{ql.subLinks.length} link{ql.subLinks.length > 1 ? "s" : ""}</span>
                        )}
                      </div>
                      {ql.subLinks.length > 0 && (
                        <HiOutlineChevronDown size={14} className="dept-quick-chevron" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ──── QUICK LINK POPUP ──────────────────── */}
          <AnimatePresence>
            {activeQuickLink && (
              <motion.div
                className="dept-ql-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveQuickLink(null)}
              >
                <motion.div
                  className="dept-ql-popup"
                  initial={{ opacity: 0, scale: 0.92, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: 20 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="dept-ql-popup-header">
                    <h3>{activeQuickLink.name}</h3>
                    <button className="dept-ql-popup-close" onClick={() => setActiveQuickLink(null)}>
                      <HiOutlineXMark size={18} />
                    </button>
                  </div>
                  <div className="dept-ql-popup-body">
                    <ul className="dept-ql-popup-list">
                      {activeQuickLink.subLinks.map((sq) => (
                        <li key={sq.id}>
                          <a
                            href={sq.link || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="dept-ql-popup-link"
                            onClick={() => setActiveQuickLink(null)}
                          >
                            <HiOutlineLink size={14} />
                            <span>{sq.name}</span>
                            <HiOutlineArrowRight size={14} className="dept-ql-popup-arrow" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          LIGHTBOX
         ═══════════════════════════════════════════════════ */}
      {lightbox && (
        <motion.div className="dept-lb-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={() => setLightbox(null)}>
          <button className="dept-lb-close" onClick={() => setLightbox(null)}><HiOutlineXMark /></button>
          {dept.photos.length > 1 && (
            <>
              <button className="dept-lb-arrow dept-lb-arrow--left" onClick={(e) => { e.stopPropagation(); prevImage(); }}><HiOutlineChevronLeft /></button>
              <button className="dept-lb-arrow dept-lb-arrow--right" onClick={(e) => { e.stopPropagation(); nextImage(); }}><HiOutlineChevronRight /></button>
            </>
          )}
          <motion.img key={lightbox.url} src={lightbox.url} alt={lightbox.alt} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }} onClick={(e) => e.stopPropagation()} />
          <div className="dept-lb-counter">{lbIndex + 1} / {dept.photos.length}</div>
        </motion.div>
      )}
    </>
  );
}

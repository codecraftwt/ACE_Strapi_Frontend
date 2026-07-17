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
  HiPlus,
  HiMinus,
} from "react-icons/hi2";
import config from "../../config.js";
import { DepartmentsSkeleton } from "../Loader/Loader";
import "./DepartmentDetail.css";

function extractText(blocks) {
  return blocks
    ?.filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter((c) => c.type === "text" && c.text.trim())
    .map((c) => c.text)
    .join(" ") || "";
}

function extractList(blocks) {
  const items = blocks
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

// ─── Variants ──────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
};

const sectionFade = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemFade = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: (i) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  }),
};

// ─── CountUp ────────────────────────────────────────────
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

// ─── Component ─────────────────────────────────────────
export default function DepartmentDetail() {
  const { id } = useParams();
  const [dept, setDept] = useState(null);
  const [faculties, setFaculties] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [lightbox, setLightbox] = useState(null);
  const [lbIndex, setLbIndex] = useState(0);
  const [galPage, setGalPage] = useState(0);
  const [vmOpen, setVmOpen] = useState(null);
  const [revIndex, setRevIndex] = useState(0);
  const [cutoffCast, setCutoffCast] = useState("");
  const [cutoffYear, setCutoffYear] = useState("");

  // ── Data fetching (unchanged) ────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/departments/${id}?populate=*`
        );
        if (res.data) {
          const item = res.data;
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
          });
        }
      } catch {
        // failed to load department
      }
    })();
  }, [id]);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/faculties?populate=*`
        );
        setFaculties(
          (res.data || []).filter((f) => {
            const deptId =
              f.department?.documentId || f.department?.id || f.department;
            return String(deptId) === String(id);
          })
        );
      } catch {
        // faculty load failed
      }
    })();
  }, [id]);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/testimonials?populate=*`
        );
        if (res.data?.length && dept) {
          setTestimonials(
            res.data
              .filter((t) => {
                const deptId = t.department?.documentId || t.department?.id || t.department;
                return String(deptId) === String(id);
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
      } catch {
        // testimonials load failed
      }
    })();
  }, [id, dept]);

  // ── Lightbox (unchanged) ─────────────────────────────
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

  if (!dept) return <DepartmentsSkeleton />;

  const heroBg = dept.photos.length > 0 ? dept.photos[0].url : null;
  const perPage = 3;
  const totalGalPages = Math.max(1, Math.ceil(dept.photos.length / perPage));
  const galStart = galPage * perPage;
  const galPhotos = dept.photos.slice(galStart, galStart + perPage);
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
          HERO
         ═══════════════════════════════════════════════════ */}
      <div className="dept-hero">
  {heroBg && (
    <div
      className="dept-hero-bg-img"
      style={{ backgroundImage: `url(${heroBg})` }}
    />
  )}

  <div className="dept-hero-overlay" />

  <div className="dept-hero-shape shape1"></div>
  <div className="dept-hero-shape shape2"></div>

  <div className="container">
    <div className="dept-hero-content">

      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <Link to="/departments" className="dept-hero-back">
          <HiOutlineArrowLeft />
          Back to Departments
        </Link>
      </motion.div>

      <motion.h1
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.15 }}
      >
        {dept.name}
      </motion.h1>

      {dept.location && (
        <motion.div
          className="dept-hero-location-pill"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.3 }}
        >
          <HiOutlineMapPin />
          <span>{dept.location}</span>
        </motion.div>
      )}

    </div>
  </div>
</div>

      {/* ═══════════════════════════════════════════════════
          BODY
         ═══════════════════════════════════════════════════ */}
      <section className="dept-body">
        <div className="container">

          {/* ──── GALLERY — 1 top + 2 bottom + arrows ── */}
          {dept.photos.length > 0 && (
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
                <h2>Department Gallery</h2>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={galPage}
                  className="dept-gal-group"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Main image */}
                  {galPhotos[0] && (
                    <div className="dept-gal-main" onClick={() => openLightbox(galPhotos[0], galStart)}>
                      <img src={galPhotos[0].url} alt={galPhotos[0].alt} loading="lazy" />
                      <div className="dept-gal-overlay"><HiOutlineEye /></div>
                    </div>
                  )}
                  {/* Two smaller images */}
                  <div className="dept-gal-thumbs">
                    {galPhotos[1] && (
                      <div className="dept-gal-thumb" onClick={() => openLightbox(galPhotos[1], galStart + 1)}>
                        <img src={galPhotos[1].url} alt={galPhotos[1].alt} loading="lazy" />
                        <div className="dept-gal-overlay"><HiOutlineEye /></div>
                      </div>
                    )}
                    {galPhotos[2] && (
                      <div className="dept-gal-thumb" onClick={() => openLightbox(galPhotos[2], galStart + 2)}>
                        <img src={galPhotos[2].url} alt={galPhotos[2].alt} loading="lazy" />
                        <div className="dept-gal-overlay"><HiOutlineEye /></div>
                      </div>
                    )}
                  </div>
                  {/* Nav bar below all images */}
                  <div className="dept-gal-nav">
                    <button
                      className="dept-gal-nav-btn"
                      onClick={() => setGalPage((prv) => Math.max(0, prv - 1))}
                      disabled={galPage === 0}
                    >
                      <HiOutlineChevronLeft />
                    </button>
                    <div className="dept-gal-nav-track">
                      {Array.from({ length: totalGalPages }).map((_, i) => (
                        <span key={i} className={`dept-gal-nav-dot ${i === galPage ? "is-active" : ""}`} />
                      ))}
                    </div>
                    <button
                      className="dept-gal-nav-btn"
                      onClick={() => setGalPage((prv) => Math.min(totalGalPages - 1, prv + 1))}
                      disabled={galPage >= totalGalPages - 1}
                    >
                      <HiOutlineChevronRight />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {/* ──── ABOUT — enhanced ────────────────────── */}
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
              <div className="dept-about-card-wrap">
                <div className="dept-about-grid">
                  {dept.headPhoto && (
                    <motion.div className="dept-about-left" variants={scaleIn} custom={0}>
                      <div className="dept-about-img-wrap">
                        <img src={dept.headPhoto} alt={dept.headName} />
                      </div>
                      <span className="dept-about-badge">Head of Department</span>
                      <h3 className="dept-about-name">{dept.headName}</h3>
                    </motion.div>
                  )}
                  {dept.description && (
                    <motion.div className="dept-about-right" variants={itemFade}>
                      <p className="dept-about-text">{dept.description}</p>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ──── STATS — always full ──────────────────── */}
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

          {/* ──── VISION & MISSION — full width accordion ── */}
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
                    <button
                      className="dept-vm-btn"
                      onClick={() => setVmOpen(vmOpen === "vision" ? null : "vision")}
                    >
                      <span className="dept-vm-btn-label">Vision</span>
                      <span className="dept-vm-btn-icon">{vmOpen === "vision" ? <HiMinus /> : <HiPlus />}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {vmOpen === "vision" && (
                        <motion.div
                          className="dept-vm-content"
                          key="vision"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <ul>
                            {dept.vision.map((v, i) => (
                              <li key={i}>{v}</li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
                {dept.mission.length > 0 && (
                  <div className={`dept-vm-item ${vmOpen === "mission" ? "is-open" : ""}`}>
                    <button
                      className="dept-vm-btn"
                      onClick={() => setVmOpen(vmOpen === "mission" ? null : "mission")}
                    >
                      <span className="dept-vm-btn-label">Mission</span>
                      <span className="dept-vm-btn-icon">{vmOpen === "mission" ? <HiMinus /> : <HiPlus />}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {vmOpen === "mission" && (
                        <motion.div
                          className="dept-vm-content"
                          key="mission"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <ul>
                            {dept.mission.map((m, i) => (
                              <li key={i}>{m}</li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ──── COURSES — formal table ──────────────── */}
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
              <h2>Courses Offered</h2>
            </div>
            {dept.courses.length === 0 ? (
              <p className="dept-empty">No courses listed.</p>
            ) : (
              <div className="dept-courses-wrap">
                <table className="dept-courses-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Course Name</th>
                      <th>Duration</th>
                      <th>Intake</th>
                      <th>Eligibility</th>
                    </tr>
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

          {/* ──── FACULTY — bigger cards, 3 per row ────── */}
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
    <h2>Our Faculty</h2>
  </div>

  {faculties.length === 0 ? (
    <p className="dept-empty">No faculty data available.</p>
  ) : (
    <div className="dept-faculty-grid">
      {faculties.map((f) => (
        <motion.div
          key={f.id}
          className="dept-faculty-card"
          variants={itemFade}
        >
          <div className="dept-faculty-top">
            <div className="dept-faculty-img">
              {f.Profile_photo?.[0] ? (
                <img
                  src={`${config.BASE_URL}${f.Profile_photo[0].url}`}
                  alt={f.Name || ""}
                />
              ) : (
                <span>{(f.Name || "?").charAt(0)}</span>
              )}
            </div>

            <h3>{f.Name || "Faculty Member"}</h3>

            {f.designation && (
              <span className="faculty-designation">
                {f.designation}
              </span>
            )}
          </div>

          <div className="faculty-divider"></div>

          {f.qualification && (
            <div className="faculty-info">
              <p className="faculty-label">Qualification</p>
              <p className="dept-faculty-qualification">
                {f.qualification}
              </p>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  )}
</motion.div>

          {/* ──── ACHIEVEMENTS — zigzag ────────────────── */}
          {dept.achievements.length > 0 && (
            <motion.div
              className="dept-block"
              variants={sectionFade}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
            >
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
                        <div className="dept-ach-zz-center">
                          <span className="dept-ach-zz-dot" />
                        </div>
                        <div className="dept-ach-zz-right" />
                      </>
                    ) : (
                      <>
                        <div className="dept-ach-zz-left" />
                        <div className="dept-ach-zz-center">
                          <span className="dept-ach-zz-dot" />
                        </div>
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

          {/* ──── CUTOFFS ──────────────────────────────── */}
          <motion.div
            className="dept-block"
            variants={sectionFade}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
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
                  <select
                    value={cutoffCast}
                    onChange={(e) => setCutoffCast(e.target.value)}
                    className="dept-cutoff-select"
                  >
                    <option value="">All Castes</option>
                    {castOptions.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={cutoffYear}
                    onChange={(e) => setCutoffYear(e.target.value)}
                    className="dept-cutoff-select"
                  >
                    <option value="">All Years</option>
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <div className="dept-cutoffs-wrap">
                  <table className="dept-cutoffs-table">
                    <thead>
                      <tr>
                        <th>Year</th>
                        <th>Category</th>
                        <th>Round 1</th>
                        <th>Round 2</th>
                        <th>Round 3</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCutoffs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="dept-empty" style={{ textAlign: "center", padding: "24px" }}>
                            No matching cutoffs found.
                          </td>
                        </tr>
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

          {/* ──── REVIEWS — bigger, attractive ────────── */}
          <motion.div
            className="dept-block"
            variants={sectionFade}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            <div className="dept-section-head">
              <span className="dept-section-bar" />
              <HiOutlineStar />
              <h2>Student Reviews</h2>
            </div>
            {testimonials.length === 0 ? (
              <p className="dept-empty">No reviews yet for this department.</p>
            ) : (
              <div className="dept-rev-wrap">
                <button
                  className="dept-rev-arrow dept-rev-arrow--left"
                  onClick={() => setRevIndex((p) => (p > 0 ? p - 1 : testimonials.length - 1))}
                >
                  <HiOutlineChevronLeft />
                </button>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={revIndex}
                    className="dept-rev-card"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                  >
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
                          <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z" />
                          </svg>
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
                <button
                  className="dept-rev-arrow dept-rev-arrow--right"
                  onClick={() => setRevIndex((p) => (p < testimonials.length - 1 ? p + 1 : 0))}
                >
                  <HiOutlineChevronRight />
                </button>
                <div className="dept-rev-counter">{revIndex + 1} / {testimonials.length}</div>
              </div>
            )}
          </motion.div>

        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          LIGHTBOX
         ═══════════════════════════════════════════════════ */}
      {lightbox && (
        <motion.div
          className="dept-lb-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={() => setLightbox(null)}
        >
          <button className="dept-lb-close" onClick={() => setLightbox(null)}><HiOutlineXMark /></button>
          {dept.photos.length > 1 && (
            <>
              <button className="dept-lb-arrow dept-lb-arrow--left" onClick={(e) => { e.stopPropagation(); prevImage(); }}><HiOutlineChevronLeft /></button>
              <button className="dept-lb-arrow dept-lb-arrow--right" onClick={(e) => { e.stopPropagation(); nextImage(); }}><HiOutlineChevronRight /></button>
            </>
          )}
          <motion.img
            key={lightbox.url}
            src={lightbox.url}
            alt={lightbox.alt}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
          />
          <div className="dept-lb-counter">{lbIndex + 1} / {dept.photos.length}</div>
        </motion.div>
      )}
    </>
  );
}

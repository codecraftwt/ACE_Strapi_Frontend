import { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineBriefcase,
  HiOutlineBuildingOffice2,
  HiOutlineTrophy,
  HiOutlineChartBar,
  HiOutlineUsers,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineCalendarDays,
  HiOutlineAcademicCap,
  HiOutlineStar,
} from "react-icons/hi2";
import config from "../../config.js";
import { PlacementsSkeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Placements.css";

const statCards = [
  { key: "totalJobOffers", label: "Total Offers", icon: HiOutlineBriefcase, color: "#2563eb" },
  { key: "totalCompanies", label: "Companies", icon: HiOutlineBuildingOffice2, color: "#7c3aed" },
  { key: "averagePackage", label: "Avg Package", icon: HiOutlineChartBar, color: "#06b6d4", suffix: " LPA" },
  { key: "highestPackage", label: "Highest Package", icon: HiOutlineTrophy, color: "#f59e0b", suffix: " LPA" },
];

const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
};

const sliderVariants = {
  enter: (dir) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
  exit: (dir) => ({ x: dir > 0 ? -300 : 300, opacity: 0, transition: { duration: 0.3 } }),
};

function extractStaffText(blocks) {
  return blocks
    ?.filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter((c) => c.type === "text" && c.text.trim())
    .map((c) => c.text)
    .join(" ") || "";
}

export default function Placements() {
  const [stats, setStats] = useState(null);
  const [placements, setPlacements] = useState(null);
  const [staff, setStaff] = useState(null);
  const [activeYear, setActiveYear] = useState(null);
  const [sliderIndex, setSliderIndex] = useState(0);
  const [sliderDir, setSliderDir] = useState(1);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/placementstatistics?populate[branchWisePlacements][populate]=department`
        );
        if (res.data?.length) {
          const mapped = res.data.map((item) => ({
            id: item.id,
            year: item.Year || "",
            totalJobOffers: item.totalJobOffers ?? 0,
            totalCompanies: item.totalCompanies ?? 0,
            averagePackage: item.averagePackage ?? 0,
            highestPackage: item.highestPackage ?? 0,
            branchWisePlacements: (item.branchWisePlacements || []).map((b) => ({
              id: b.id,
              totalPlaced: b.totalPlaced ?? 0,
              highestPackage: b.highestPackage ?? 0,
              averagePackage: b.averagePackage ?? 0,
              deptName: b.department?.deptName || `Department #${b.department?.id || b.id}`,
            })),
          }));
          setStats(mapped);
          setActiveYear(mapped[0]?.year || null);
        } else {
          setStats([]);
        }
      } catch {
        setStats([]);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/placements?populate=*`
        );
        if (res.data?.length) {
          setPlacements(
            res.data.map((item) => ({
              id: item.id,
              companyName: item.companyName || "",
              package: item.Package || 0,
              studentName: item.studentName || "",
              year: item.Year || "",
              department: item.department?.deptName || "",
              companyImg: item.companyImg?.[0]
                ? `${config.BASE_URL}${item.companyImg[0].url}`
                : null,
              studentImg: item.studentImg?.[0]
                ? `${config.BASE_URL}${item.studentImg[0].url}`
                : null,
            }))
          );
        } else {
          setPlacements([]);
        }
      } catch {
        setPlacements([]);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/placementstaff?populate[Photo]=true&populate[faculties][populate]=*`
        );
        if (res.data) {
          setStaff({
            name: res.data.Name || "",
            position: res.data.Position || "",
            email: res.data.Email || "",
            phone: res.data.Phone || "",
            message: extractStaffText(res.data.TOPMessage),
            photo: res.data.Photo?.[0]
              ? `${config.BASE_URL}${res.data.Photo[0].url}`
              : null,
            faculties: (res.data.faculties || []).map((f) => ({
              id: f.id,
              name: f.Name || "",
              designation: f.designation || "",
              department: f.department?.deptName || f.department?.name || "",
              email: f.Email || "",
              phone: f.Phone || "",
              photo: f.Profile_photo?.[0]
                ? `${config.BASE_URL}${f.Profile_photo[0].url}`
                : null,
            })),
          });
        }
      } catch {
        /* ignore */
      }
    })();
  }, []);

  const years = useMemo(
    () => (stats ? [...new Set(stats.map((s) => s.year).filter(Boolean))].sort() : []),
    [stats]
  );

  const activeData = useMemo(
    () => stats?.find((s) => s.year === activeYear) || null,
    [stats, activeYear]
  );

  const nextSlide = useCallback(() => {
    if (!placements?.length) return;
    setSliderDir(1);
    setSliderIndex((prev) => (prev + 1) % placements.length);
  }, [placements]);

  const prevSlide = useCallback(() => {
    if (!placements?.length) return;
    setSliderDir(-1);
    setSliderIndex((prev) => (prev - 1 + placements.length) % placements.length);
  }, [placements]);

  useEffect(() => {
    if (!placements?.length) return;
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [placements, nextSlide]);

  if (stats === null || placements === null) return <PlacementsSkeleton />;
  if (!stats.length && !placements.length)
    return (
      <section className="pl-section">
        <div className="container">
          <SectionHeading title="Placement Statistics" subtitle="Year-wise placement records" />
          <ComingSoon message="Placement statistics coming soon." />
        </div>
      </section>
    );

  const current = placements?.[sliderIndex];

  return (
    <section className="pl-section">
      <div className="pl-bg-glow" />

      <div className="container">
        {/* ===== TOP: Placement Officer ===== */}
        {staff && (
          <div className="pl-staff-section">
            <SectionHeading
              title="Placement Cell"
              subtitle="Meet our placement team"
            />

            <div className="pl-staff-officer">
              <div className="pl-staff-officer-left">
                <div className="pl-staff-photo-wrap">
                  {staff.photo ? (
                    <img
                      src={staff.photo}
                      alt={staff.name}
                      className="pl-staff-photo"
                    />
                  ) : (
                    <div className="pl-staff-photo pl-staff-photo--fallback">
                      <HiOutlineAcademicCap />
                    </div>
                  )}
                </div>
                <h3 className="pl-staff-name">{staff.name}</h3>
                <span className="pl-staff-position">{staff.position}</span>
                <div className="pl-staff-contact">
                  {staff.email && (
                    <span className="pl-staff-contact-item">
                      <span className="pl-staff-contact-label">Email</span>
                      <span>{staff.email}</span>
                    </span>
                  )}
                  {staff.phone && (
                    <span className="pl-staff-contact-item">
                      <span className="pl-staff-contact-label">Phone</span>
                      <span>{staff.phone}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="pl-staff-officer-right">
                <div className="pl-staff-message">
                  <p>{staff.message}</p>
                </div>
              </div>
            </div>
          </div>
        )}
 
        {/* ===== Placement Statistics ===== */ }
        <div className="pt-5"></div>
        <SectionHeading
          title="Placement Statistics"
          subtitle="Track our students' placement performance across years"
         
        />

        {stats?.length > 0 && (
          <>
            <div className="pl-year-tabs">
              {years.map((y) => (
                <button
                  key={y}
                  className={`pl-year-tab ${activeYear === y ? "is-active" : ""}`}
                  onClick={() => setActiveYear(y)}
                >
                  {y}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait" custom={activeYear}>
              {activeData && (
                <motion.div
                  key={activeData.year}
                  variants={sectionVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <div className="pl-stats-row">
                    {statCards.map(({ key, label, icon: Icon, color, suffix }, idx) => (
                      <div className="pl-stat-card-wrapper" key={key}>
                        <div className="pl-stat-card">
                          <div className="pl-stat-icon" style={{ background: `${color}18`, color }}>
                            <Icon />
                          </div>
                          <div className="pl-stat-info">
                            <span className="pl-stat-label">{label}</span>
                            <span className="pl-stat-value">
                              {activeData[key]}{suffix || ""}
                            </span>
                          </div>
                        </div>
                        {idx < statCards.length - 1 && <div className="pl-stat-connector" />}
                      </div>
                    ))}
                  </div>

                  {activeData.branchWisePlacements?.length > 0 && (
                    <div className="pl-table-wrap">
                      <h3 className="pl-table-title">
                        <HiOutlineUsers />
                        Branch-wise Placements
                      </h3>
                      <div className="pl-table-scroll">
                        <table className="pl-table">
                          <thead>
                            <tr>
                              <th>Department</th>
                              <th>Total Placed</th>
                              <th>Highest Package</th>
                              <th>Average Package</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeData.branchWisePlacements.map((b, i) => (
                              <tr key={b.id || i}>
                                <td>
                                  <span className="pl-dept-badge">{b.deptName}</span>
                                </td>
                                <td>{b.totalPlaced}</td>
                                <td>{b.highestPackage} LPA</td>
                                <td>{b.averagePackage} LPA</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

        {/* ===== Placement Banner / Slider ===== */}
        {placements?.length > 0 && (
          <div className="pl-slider-section">
            <SectionHeading
              title="Placement Highlights"
              subtitle="Our top placements this year"
            />

            <div className="pl-slider">
              <button className="pl-slider-btn pl-slider-btn--prev" onClick={prevSlide} aria-label="Previous">
                <HiOutlineChevronLeft />
              </button>

              <div className="pl-slider-viewport">
                <AnimatePresence mode="wait" custom={sliderDir}>
                  {current && (
                    <motion.div
                      key={current.id}
                      className="pl-slide-card"
                      custom={sliderDir}
                      variants={sliderVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                    >
                      <div className="pl-slide-year-highlight">
                        <HiOutlineCalendarDays />
                        <span>{current.year}</span>
                      </div>

                      <div className={`pl-slide-main ${sliderIndex % 2 !== 0 ? "pl-slide-main--reverse" : ""}`}>
                        <div className="pl-slide-col pl-slide-col--company">
                          <div className="pl-slide-company-logo-area">
                            {current.companyImg ? (
                              <img
                                src={current.companyImg}
                                alt={current.companyName}
                                className="pl-slide-company-logo"
                              />
                            ) : (
                              <div className="pl-slide-company-logo pl-slide-company-logo--fallback">
                                <HiOutlineBuildingOffice2 />
                              </div>
                            )}
                          </div>

                          <h3 className="pl-slide-company-name">
                            {current.companyName}
                          </h3>
                        </div>

                        <div className="pl-slide-col pl-slide-col--img">
                          {current.studentImg ? (
                            <div className="pl-slide-img-wrap">
                              <img
                                src={current.studentImg}
                                alt={current.studentName}
                                className="pl-slide-student-img"
                              />
                            </div>
                          ) : (
                            <div className="pl-slide-img-wrap pl-slide-img-wrap--fallback">
                              <HiOutlineAcademicCap />
                            </div>
                          )}
                        </div>

                        <div className="pl-slide-col pl-slide-col--info">
                          <h2 className="pl-slide-student-name">{current.studentName}</h2>

                          <p className="pl-slide-dept-name">{current.department}</p>

                          <div className="pl-slide-package-badge">
                            <span className="pl-package-rupee">&#8377;</span>
                            <span className="pl-package-amount">{current.package}</span>
                            <span className="pl-package-lpa">LPA</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button className="pl-slider-btn pl-slider-btn--next" onClick={nextSlide} aria-label="Next">
                <HiOutlineChevronRight />
              </button>
            </div>

            <div className="pl-slider-dots">
              {placements.map((_, i) => (
                <button
                  key={i}
                  className={`pl-slider-dot ${i === sliderIndex ? "is-active" : ""}`}
                  onClick={() => {
                    setSliderDir(i > sliderIndex ? 1 : -1);
                    setSliderIndex(i);
                  }}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* ===== Placement Committee Members ===== */}
        {staff?.faculties?.length > 0 && (
          <div className="pl-staff-faculties">
            <h3 className="pl-staff-faculties-title">
              <HiOutlineUsers />
              Placement Committee Members
            </h3>
            <div className="pl-staff-faculties-grid">
              {staff.faculties.map((f) => (
                <div className="pl-staff-faculty-card" key={f.id}>
                  <div className={`pl-staff-faculty-avatar${f.photo ? ' pl-staff-faculty-avatar--img' : ''}`}>
                    {f.photo ? (
                      <img src={f.photo} alt={f.name} />
                    ) : (
                      <HiOutlineAcademicCap />
                    )}
                  </div>
                  <div className="pl-staff-faculty-info">
                    <h4 className="pl-staff-faculty-name">{f.name}</h4>
                    <span className="pl-staff-faculty-designation">{f.designation}</span>
                    <span className="pl-staff-faculty-department">{f.department || "—"}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
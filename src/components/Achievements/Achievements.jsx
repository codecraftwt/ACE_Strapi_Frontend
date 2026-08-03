import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineTrophy,
  HiOutlineAcademicCap,
  HiOutlineBuildingLibrary,
  HiOutlineCalendarDays,
  HiOutlineFunnel,
  HiOutlineXMark,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from "react-icons/hi2";
import config from "../../config.js";
import { getMediaUrl } from "../../utils/media.js";
import MediaImage from "../common/MediaImage/MediaImage.jsx";
import { AchievementsSkeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Achievements.css";

function extractText(blocks) {
  return blocks
    ?.filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter((c) => c.type === "text" && c.text.trim())
    .map((c) => c.text)
    .join("\n\n") || "";
}

const categoryMeta = {
  Studnet: { icon: HiOutlineAcademicCap, className: "ach-cat--student", label: "Student" },
  Deparments: { icon: HiOutlineBuildingLibrary, className: "ach-cat--department", label: "Department" },
  Institue: { icon: HiOutlineTrophy, className: "ach-cat--institute", label: "Institute" },
};

export default function Achievements() {
  const [achievements, setAchievements] = useState(null);
  const [filter, setFilter] = useState("all");
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/achievements?populate=*`
        );
        if (res.data?.length) {
          setAchievements(
            res.data.map((item) => ({
              id: item.id,
              title: item.tiltle || "",
              description: extractText(item.description),
              date: item.Date || "",
              category: item.Category || "Institue",
              images: item.Images?.length
                ? item.Images.map((img) => ({
                    url: getMediaUrl(img),
                    alt: img.alternativeText || "Achievement image",
                  }))
                : [],
            }))
          );
        } else {
          setAchievements([]);
        }
      } catch {
        setAchievements([]);
      }
    })();
  }, []);

  const categories = useMemo(
    () => (achievements ? [...new Set(achievements.map((a) => a.category))] : []),
    [achievements]
  );

  const filtered = useMemo(() => {
    if (!achievements) return [];
    return filter === "all"
      ? achievements
      : achievements.filter((a) => a.category === filter);
  }, [achievements, filter]);

  const currentAch = filtered[current] || null;

  useEffect(() => {
    setCurrent(0);
  }, [filter]);

  const next = () => {
    if (!filtered.length) return;
    setCurrent((prev) => (prev + 1 >= filtered.length ? 0 : prev + 1));
  };

  const prev = () => {
    if (!filtered.length) return;
    setCurrent((prev) => (prev === 0 ? filtered.length - 1 : prev - 1));
  };

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  if (achievements === null) return <AchievementsSkeleton />;
  if (!achievements.length)
    return (
      <section className="ach-section">
        <div className="container">
          <SectionHeading title="Achievements" subtitle="Our milestones & recognitions" />
          <ComingSoon message="No achievements listed yet." />
        </div>
      </section>
    );

  return (
    <section className="ach-section">
      <div className="ach-bg-glow" />
      <div className="container">
        <SectionHeading title="Achievements" subtitle="Our milestones & recognitions" />

        {categories.length > 1 && (
          <div className="ach-filter">
            <HiOutlineFunnel className="ach-filter-icon" />
            <div className="ach-filter-list">
              <button
                className={`ach-filter-btn ${filter === "all" ? "is-active" : ""}`}
                onClick={() => setFilter("all")}
              >
                All
              </button>
              {categories.map((cat) => {
                const meta = categoryMeta[cat] || categoryMeta.Institue;
                const Icon = meta.icon;
                return (
                  <button
                    key={cat}
                    className={`ach-filter-btn ${filter === cat ? "is-active" : ""}`}
                    onClick={() => setFilter(cat)}
                  >
                    <Icon />
                    {meta.label}
                  </button>
                );
              })}
            </div>
            {filter !== "all" && (
              <button className="ach-filter-clear" onClick={() => setFilter("all")}>
                <HiOutlineXMark />
              </button>
            )}
          </div>
        )}

        {filtered.length > 0 && currentAch ? (
          <>
            <div className="ach-slider">
              <button className="ach-arrow ach-arrow--left" onClick={prev}>
                <HiOutlineChevronLeft />
              </button>

              <div className="ach-slider-track">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentAch.id}
                    className="ach-slide"
                    initial={{ opacity: 0, x: 80 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -80 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {currentAch.images.length > 0 && (
                      <div className="ach-slide-image-wrap">
                        <MediaImage
                          url={currentAch.images[0].url}
                          alt={currentAch.images[0].alt}
                          className="ach-slide-image"
                        />
                      </div>
                    )}

                    <div className="ach-slide-content">
                      <div className="ach-slide-top">
                        <span className={`ach-cat-badge ${(categoryMeta[currentAch.category] || categoryMeta.Institue).className}`}>
                          {(categoryMeta[currentAch.category] || categoryMeta.Institue).label}
                        </span>
                        {currentAch.date && (
                          <span className="ach-date">
                            <HiOutlineCalendarDays />
                            {formatDate(currentAch.date)}
                          </span>
                        )}
                      </div>
                      <h3 className="ach-title">{currentAch.title}</h3>
                      <p className="ach-desc">{currentAch.description}</p>
                      {currentAch.images.length > 1 && (
                        <div className="ach-thumbs-row">
                          {currentAch.images.map((img, i) => (
                            <button key={i} className="ach-thumb" onClick={() => {}}>
                              <MediaImage url={img.url} alt={img.alt} />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <button className="ach-arrow ach-arrow--right" onClick={next}>
                <HiOutlineChevronRight />
              </button>
            </div>

            <div className="ach-dots">
              {filtered.map((_, i) => (
                <button
                  key={i}
                  className={`ach-dot ${i === current ? "is-active" : ""}`}
                  onClick={() => setCurrent(i)}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="ach-empty">No achievements found for this category.</div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import {
  HiOutlineClock,
  HiOutlineAcademicCap,
  HiOutlineBriefcase,
  HiOutlineSun,
  HiArrowRight,
  HiOutlineBuildingLibrary,
  HiOutlineUserGroup,
  HiOutlineStar,
} from "react-icons/hi2";
import config from "../../config.js";
import { AboutSkeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./About.css";

function extractText(blocks) {
  return blocks
    ?.filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter((c) => c.type === "text" && c.text.trim())
    .map((c) => c.text)
    .join(" ") || "";
}

const sections = [
  {
    key: "History",
    icon: HiOutlineClock,
    label: "History",
    desc: "Our journey through the years",
  },
  {
    key: "academicExcellence",
    icon: HiOutlineAcademicCap,
    label: "Academic Excellence",
    desc: "Commitment to quality education",
  },
  {
    key: "Placements",
    icon: HiOutlineBriefcase,
    label: "Placements",
    desc: "Building successful careers",
  },
  {
    key: "campusLife",
    icon: HiOutlineSun,
    label: "Campus Life",
    desc: "Beyond the classroom",
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

const statVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] },
  }),
};

export default function About({ showonly = false, showAll = false }) {
  const [intro, setIntro] = useState(null);
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/homes?populate=*`
        );
        const item = res.data?.[0];
        if (!item) return;
        setIntro({
          content: extractText(item.Introduction),
          image: item.herosiderImgs?.[1]
            ? `${config.BASE_URL}${item.herosiderImgs[1].url}`
            : null,
        });
      } catch {
        /* noop */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(`${config.BASE_URL}/api/about`);
        const item = res.data;
        if (!item) return;
        setAboutData({
          title: item.title || "",
          History: extractText(item.History),
          academicExcellence: extractText(item.academicExcellence),
          Placements: extractText(item.Placements),
          campusLife: extractText(item.campusLife),
        });
      } catch {
        /* noop */
      }
    })();
  }, []);

  const hasIntro = intro?.content || intro?.image;
  const hasAbout =
    aboutData &&
    (aboutData.History ||
      aboutData.academicExcellence ||
      aboutData.Placements ||
      aboutData.campusLife);

  if (loading) return <AboutSkeleton />;

  if (!hasIntro && !hasAbout) {
    return (
      <section className="about-section">
        <div className="about-container">
          <SectionHeading title="About" />
          <ComingSoon />
        </div>
      </section>
    );
  }

  return (
    <section className="about-section" id="about">
      <div className="about-bg-glow" />
      <div className="about-container">
        <SectionHeading title={aboutData?.title || "About"} />

        {hasIntro && (showonly || showAll) && (
          <div className="about-intro-wrap">
            <div className="about-intro-grid">
              {intro.image && (
                <motion.div
                  className="about-intro-img-col"
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="about-intro-img-box">
                    <img src={intro.image} alt="" />
                  </div>
                </motion.div>
              )}

              <motion.div
                className="about-intro-content"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="about-intro-tag">Welcome to</div>
                {intro.content && (
                  <p className="about-intro-text">{intro.content}</p>
                )}

                {showonly && (
                  <div className="about-intro-actions">
                    <Link
                      to="/about"
                      className="about-btn"
                      onClick={() =>
                        window.scrollTo({ top: 0, behavior: "smooth" })
                      }
                    >
                      Explore More
                      <HiArrowRight />
                    </Link>
                  </div>
                )}
              </motion.div>
            </div>

            {showAll && (
              <motion.div
                className="about-stats-row"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
              >
                {[
                  {
                    icon: HiOutlineBuildingLibrary,
                    label: "Departments",
                    value: "4",
                  },
                  {
                    icon: HiOutlineAcademicCap,
                    label: "Programs",
                    value: "6+",
                  },
                  {
                    icon: HiOutlineUserGroup,
                    label: "Faculty",
                    value: "40+",
                  },
                  {
                    icon: HiOutlineStar,
                    label: "Years Legacy",
                    value: "25+",
                  },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    className="about-stat-item"
                    variants={statVariants}
                    custom={i}
                  >
                    <div className="about-stat-icon-bg">
                      <stat.icon />
                    </div>
                    <div className="about-stat-info">
                      <span className="about-stat-value">{stat.value}</span>
                      <span className="about-stat-label">{stat.label}</span>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        )}

        {hasAbout && showAll && (
          <motion.div
            className="about-cards-grid"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
          >
            {sections.map(({ key, icon: Icon, label, desc }) => {
              const text = aboutData?.[key];
              if (!text) return null;
              return (
                <motion.div
                  key={key}
                  className="about-feature-card"
                  variants={cardVariants}
                >
                  <div className="about-feature-accent" />
                  <div className="about-feature-icon-wrap">
                    <Icon />
                  </div>
                  <div className="about-feature-body">
                    <div className="about-feature-header">
                      <h3 className="about-feature-title">{label}</h3>
                      <span className="about-feature-desc">{desc}</span>
                    </div>
                    <p className="about-feature-text">{text}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}

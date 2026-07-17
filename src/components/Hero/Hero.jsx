import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  HiOutlineUserGroup,
  HiOutlineBuildingOffice2,
  HiOutlineBriefcase,
} from "react-icons/hi2";
import config from "../../config.js";
import { HeroSkeleton } from "../Loader/Loader";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Hero.css";

function extractText(blocks) {
  return blocks
    ?.filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter((c) => c.type === "text" && c.text.trim())
    .map((c) => c.text)
    .join(" ") || "";
}

const statConfig = [
  { key: "students", icon: HiOutlineUserGroup, label: "Students" },
  { key: "departments", icon: HiOutlineBuildingOffice2, label: "Departments" },
  { key: "placement", icon: HiOutlineBriefcase, label: "Placement Rate" },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function Hero() {
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/homes?populate=*`
        );
        const item = res.data?.[0];
        if (!item) return;

        setData({
          title: item.heroTitle || "",
          subtitle: extractText(item.heroSubtitle),
          button: item.herobutton || "",
          image: item.herosiderImgs?.[0]
            ? `${config.BASE_URL}${item.herosiderImgs[0].url}`
            : null,
        });
      } catch (_) { }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(`${config.BASE_URL}/api/statistic`);
        const d = res.data;
        if (!d) return;
        setStats(d);
      } catch (_) { }
    })();
  }, []);

  if (data === null) return <HeroSkeleton />;
  if (!data.title && !data.subtitle && !data.image) {
    return (
      <section className="hero-section">
        <div className="hero-container" style={{ paddingTop: "160px", paddingBottom: "100px" }}>
          <ComingSoon />
        </div>
      </section>
    );
  }

  const statValues = stats
    ? {
      students: stats.students,
      departments: stats.departments,
      placement: `${stats.placement}%`,
    }
    : null;

  return (
    <section
      className="hero-section"
      style={{
        backgroundImage: data.image
          ? `linear-gradient(rgba(8,18,35,.65), rgba(8,18,35,.65)), url(${data.image})`
          : "none",
      }}
    >
      <div className="hero-overlay"></div>

      <div className="hero-container">
        <motion.div
          className="hero-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
         

          {data.title && (
            <motion.h1 className="hero-title" variants={itemVariants}>
              {data.title}
            </motion.h1>
          )}

          {data.subtitle && (
            <motion.p className="hero-desc" variants={itemVariants}>
              {data.subtitle}
            </motion.p>
          )}

          {data.button && (
            <motion.div
              className="hero-actions"
              variants={itemVariants}
            >
              <button className="hero-btn">
                {data.button}

                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>

              
            </motion.div>
          )}

          
          
        </motion.div>
      </div>

      <div className="hero-scroll">
        <span></span>
      </div>
    </section>
  );
}

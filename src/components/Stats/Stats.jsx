import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  HiOutlineUserGroup,
  HiOutlineAcademicCap,
  HiOutlineBuildingOffice2,
  HiOutlineBriefcase,
  HiOutlineCalendarDays,
} from "react-icons/hi2";

import config from "../../config";
import { StatsSkeleton } from "../Loader/Loader";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Stats.css";

const iconMap = {
  students: HiOutlineUserGroup,
  Faculty: HiOutlineAcademicCap,
  departments: HiOutlineBuildingOffice2,
  placement: HiOutlineBriefcase,
  years: HiOutlineCalendarDays,
};

const labels = {
  students: "Students",
  Faculty: "Faculty",
  departments: "Departments",
  placement: "Placement",
  years: "Experience",
};

const subLabels = {
  students: "Active Learners",
  Faculty: "Expert Faculties",
  departments: "Academic Schools",
  placement: "Campus Placement",
  years: "Years of Excellence",
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.12,
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

export default function Stats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/statistic`
        );

        const d = res.data;

        if (!d) return;

        setStats([
          {
            key: "students",
            value: d.students,
          },
          {
            key: "Faculty",
            value: d.Faculty,
          },
          {
            key: "departments",
            value: d.departments,
          },
          {
            key: "placement",
            value: `${d.placement}%`,
          },
          {
            key: "years",
            value: d.years,
          },
        ]);
      } catch (_) {}
    })();
  }, []);

  if (stats === null) return <StatsSkeleton />;

  if (!stats.length)
    return (
      <ComingSoon message="Statistics will appear here once added in Strapi." />
    );

  return (
    <section className="stats-section">
      <div className="stats-container">
        <motion.div
          className="stats-glass"
          initial={{
            opacity: 0,
            y: 50,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          transition={{
            duration: 0.7,
          }}
        >
          <div className="stats-grid">
            {stats.map((stat, i) => {
              const Icon = iconMap[stat.key];

              return (
                <motion.div
                  key={stat.key}
                  className="stat-premium"
                  custom={i}
                  variants={cardVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{
                    once: true,
                  }}
                  whileHover={{
                    y: -8,
                    scale: 1.02,
                  }}
                >
                  <div className="stat-premium-icon">
                    <Icon />
                  </div>

                  <div className="stat-content">
                    <motion.div
                      className="stat-premium-num"
                      initial={{
                        opacity: 0,
                        scale: 0.6,
                      }}
                      whileInView={{
                        opacity: 1,
                        scale: 1,
                      }}
                      viewport={{
                        once: true,
                      }}
                      transition={{
                        delay: i * 0.1 + 0.2,
                        duration: 0.4,
                      }}
                    >
                      {stat.value}
                    </motion.div>

                    <div className="stat-premium-label">
                      {labels[stat.key]}
                    </div>

                    <div className="stat-premium-sub">
                      {subLabels[stat.key]}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
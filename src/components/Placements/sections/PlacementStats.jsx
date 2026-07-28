import { useState } from "react";
import { motion } from "framer-motion";
import {
  HiOutlineBriefcase,
  HiOutlineBuildingOffice2,
  HiOutlineCurrencyRupee,
  HiOutlineSparkles,
  HiOutlineChartBar,
} from "react-icons/hi2";
import { EASE, sectionFade, stagger, itemFade } from "./placementUtils";
import CountUp from "./CountUp";
import MagneticButton from "./MagneticButton";

export default function PlacementStats({ yearlyData }) {
  const [activeYear, setActiveYear] = useState(
    yearlyData.length ? yearlyData[yearlyData.length - 1].year : null
  );

  const activeData = yearlyData.find((y) => y.year === activeYear);

  if (!yearlyData.length) return null;

  return (
    <motion.div
      className="plc-section"
      variants={sectionFade}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
    >
      <div className="plc-section-header">
        <motion.div
          className="plc-section-icon"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        >
          <HiOutlineChartBar />
        </motion.div>
        <div>
          <h2 className="plc-section-title">Placement Statistics</h2>
          <p className="plc-section-sub">
            Year-over-year performance across leading organizations
          </p>
        </div>
      </div>

      <div className="plc-year-tabs">
        {yearlyData.map((y) => (
          <MagneticButton
            key={y.year}
            className={`plc-year-tab${activeYear === y.year ? " is-active" : ""}`}
            onClick={() => setActiveYear(y.year)}
          >
            <span className="plc-year-tab-year">{y.year}</span>
            <span className="plc-year-tab-meta">
              {y.totalOffers} offers · {y.companies} companies
            </span>
          </MagneticButton>
        ))}
      </div>

      {activeData && (
        <motion.div
          className="plc-stats-grid"
          key={activeYear}
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          {[
            { icon: HiOutlineBriefcase, value: parseInt(activeData.totalOffers) || 0, label: "Total Job Offers", gradient: "plc-stat-gradient--blue" },
            { icon: HiOutlineBuildingOffice2, value: parseInt(activeData.companies) || 0, label: "Companies Visited", gradient: "plc-stat-gradient--orange" },
            { icon: HiOutlineCurrencyRupee, value: activeData.avgPackage, label: "Average Package", gradient: "plc-stat-gradient--green", raw: true },
            { icon: HiOutlineSparkles, value: activeData.highestPackage, label: "Highest Package", gradient: "plc-stat-gradient--purple", raw: true },
          ].map((stat, i) => (
            <motion.div key={i} className="plc-stat-card" variants={itemFade}>
              <div className="plc-stat-card-bg">
                <svg viewBox="0 0 200 120" fill="none">
                  <path
                    d={["M0 100 Q50 60 100 80 T200 40 V120 H0Z", "M0 80 Q60 40 120 70 T200 30 V120 H0Z", "M0 90 Q40 50 90 65 T200 45 V120 H0Z", "M0 85 Q55 35 110 55 T200 35 V120 H0Z"][i]}
                    fill="currentColor"
                  />
                </svg>
              </div>
              <div className={`plc-stat-icon-circle ${stat.gradient}`}>
                <stat.icon />
              </div>
              <div className="plc-stat-value">
                {stat.raw ? stat.value : <CountUp end={stat.value} />}
              </div>
              <div className="plc-stat-label">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

import { useEffect, useState, useRef } from "react";
import axios from "axios";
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
  years: HiOutlineCalendarDays,
  students: HiOutlineUserGroup,
  Faculty: HiOutlineAcademicCap,
  departments: HiOutlineBuildingOffice2,
  placement: HiOutlineBriefcase,
};

const labels = {
  years: "Years of Excellence",
  students: "Students",
  Faculty: "Faculty",
  departments: "Departments",
  placement: "Placement Success",
};

const descriptions = {
  years: "Building excellence since inception",
  students: "Successful learners across disciplines",
  Faculty: "Experienced educators and researchers",
  departments: "Engineering & technology disciplines",
  placement: "Industry connections and career growth",
};

function parseValue(value) {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return 0;
  return Number(value.replace(/[^0-9]/g, "")) || 0;
}

function formatNumber(value) {
  return `${value}+`;
}

const FOUNDED_YEAR = 1983;

function Counter({ value, start, formatter }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start || value === 0) return;

    let startTime = null;
    let raf;

    const animate = (time) => {
      if (!startTime) startTime = time;
      const progress = Math.min((time - startTime) / 2000, 1);
      setCount(Math.floor(progress * value));
      if (progress < 1) raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [start, value]);

  return <>{formatter(count)}</>;
}

function StatItem({ item, index, revealed }) {
  const Icon = iconMap[item.key];
  const value = parseValue(item.value);

  return (
    <div
      className="stat-item"
      style={{ animationDelay: `${index * 120}ms` }}
    >
      <div className="stat-icon">
        <Icon />
      </div>
      <div className="stat-number">
        {revealed ? (
          <Counter
            value={value}
            start={revealed}
            formatter={(v) => formatNumber(v)}
          />
        ) : (
          "0"
        )}
      </div>
      <h3>{labels[item.key]}</h3>
     
    </div>
  );
}

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axios.get(`${config.BASE_URL}/api/statistic`);
        const d = data.data;
        setStats([
          { key: "years", value: d.years },
          { key: "students", value: d.students },
          { key: "Faculty", value: d.Faculty },
          { key: "departments", value: d.departments },
          { key: "placement", value: d.placement },
        ]);
      } catch (error) {
        console.log(error);
      }
    };
    fetchStats();
  }, []);

  /* Attach observer AFTER stats load so ref.current exists */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [stats]);

  if (!stats) return <StatsSkeleton />;

  const years = stats.find((item) => item.key === "years");
  const others = stats.filter((item) => item.key !== "years");

  return (
    <section className="stats-section" ref={ref}>
      <div className="stats-container">
        <div className="stats-header">
          <span className="stats-badge">OUR LEGACY</span>
          <h2>Excellence Through Numbers</h2>
          <p>
            Discover the achievements, innovation, and academic excellence that
            define KIT College of Engineering.
          </p>
        </div>

        {years && (
          <div className="stats-tree">
            <div className="legacy-wrapper">
              <div className="legacy-circle">
                <div className="legacy-value">
                  {visible
                    ? formatNumber(
                        new Date().getFullYear() - FOUNDED_YEAR
                      )
                    : "0"}
                </div>
                <span>Years</span>
                <small>Since {FOUNDED_YEAR}</small>
              </div>
            </div>

            <svg
              className="stats-connect-lines"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <line
                x1="50" y1="0" x2="12.5" y2="100"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="50" y1="0" x2="37.5" y2="100"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="50" y1="0" x2="62.5" y2="100"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="50" y1="0" x2="86.5" y2="95"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <div className="stats-grid">
              {others.map((item, index) => (
                <StatItem
                  key={item.key}
                  item={item}
                  index={index}
                  revealed={visible}
                />
              ))}
            </div>
          </div>
        )}

        <div className="stats-footer">
          Building Engineers
          <span>·</span>
          Creating Leaders
          <span>·</span>
          Shaping Tomorrow
        </div>
      </div>
    </section>
  );
}

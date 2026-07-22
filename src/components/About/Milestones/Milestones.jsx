import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./Milestones.css";

const ease = [0.22, 1, 0.36, 1];

function TreeBranch({ item, index, isLatest }) {
  const isLeft = index % 2 === 0;

  return (
    <motion.div
      className={`ms-branch ${isLeft ? "ms-branch-left" : "ms-branch-right"}`}
      initial={{ opacity: 0, x: isLeft ? -30 : 30, y: -20 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 26, mass: 0.7 }}
    >
      {/* connector line */}
      <div className={`ms-connector ${isLeft ? "ms-conn-right" : "ms-conn-left"}`} />

      {/* node dot */}
      <div className={`ms-node ${isLatest ? "ms-node-glow" : ""}`} />

      {/* card */}
      <motion.div
        className={`ms-card ${isLatest ? "ms-card-hot" : ""}`}
        whileHover={{ y: -4, transition: { duration: 0.25, ease } }}
      >
        <div className="ms-card-glass">
          <span className="ms-card-year">{item.year}</span>
          <div className="ms-card-rule" />
          <p className="ms-card-desc">{item.description}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Milestones() {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [count, setCount] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    async function fetch() {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/about?populate[milestones][populate]=*`
        );
        setMilestones(data.data?.milestones || []);
      } catch (err) {
        console.error("Milestones fetch error:", err);
        setError("Failed to load milestones.");
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, []);

  const regular = milestones.filter(
    (m) => m.description !== "AND WE GO BEYOND"
  );
  const finale = milestones.find(
    (m) => m.description === "AND WE GO BEYOND"
  );
  const total = regular.length;

  // Auto-reveal every 1s
  useEffect(() => {
    if (loading || error || total === 0) return;
    setCount(1);
    timerRef.current = setInterval(() => {
      setCount((prev) => {
        if (prev >= total) {
          clearInterval(timerRef.current);
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [loading, error, total]);

  // Visible items: oldest first (1983 at bottom, newest at top)
  const visible = regular.slice(0, count);

  // Growth line height: percentage of total tree
  const treeH = total * 90 + 60;
  const growthH = count > 0 ? (count / total) * 100 : 0;

  return (
    <section className="ms">
      <div className="ms-glow ms-glow-a" />
      <div className="ms-glow ms-glow-b" />

      {/* ─── Hero ─── */}
      <div className="ms-hero">
        <motion.span
          className="ms-hero-tag"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease }}
        >
          OUR JOURNEY
        </motion.span>
        <motion.h1
          className="ms-hero-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06, ease }}
        >
          Milestones
        </motion.h1>
        <motion.div
          className="ms-hero-rule"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.55, delay: 0.12, ease }}
        />
        <motion.p
          className="ms-hero-sub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          42 Years of Journey Towards Academic Excellence
        </motion.p>
      </div>

      {/* ─── Loading / Error ─── */}
      {loading && (
        <div className="ms-loader">
          <div className="ms-spinner" />
        </div>
      )}
      {error && <p className="ms-loader ms-err">{error}</p>}

      {/* ─── Tree ─── */}
      {!loading && !error && total > 0 && (
        <div className="ms-tree-section">
          <div className="ms-tree" style={{ minHeight: treeH }}>

            {/* Finale crown — sits above the trunk */}
            {finale && count >= total && (
              <motion.div
                className="ms-crown-top"
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 26, mass: 0.7 }}
              >
                <div className="ms-crown-stem" />
                <div className="ms-crown-card">
                  <motion.div
                    className="ms-crown-decor"
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.5, delay: 0.15, ease }}
                  >
                    <div className="ms-crown-hr" />
                    <span className="ms-crown-gem">&#9670;</span>
                    <div className="ms-crown-hr" />
                  </motion.div>
                  <motion.h2
                    className="ms-crown-text"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.25, ease }}
                  >
                    {finale.description}
                  </motion.h2>
                  <motion.p
                    className="ms-crown-sub"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.4 }}
                  >
                    The best is yet to come
                  </motion.p>
                </div>
              </motion.div>
            )}

            {/* Trunk + Branches */}
            <div className="ms-trunk-area">
              {/* Growth line */}
              <div className="ms-trunk">
                <div className="ms-trunk-base" />
                <motion.div
                  className="ms-trunk-fill"
                  animate={{ height: `${growthH}%` }}
                  transition={{ duration: 0.8, ease }}
                />
              </div>

              {/* Branches: rendered oldest-first, column-reverse flips visually */}
              <div className="ms-branches">
                <AnimatePresence>
                  {visible.map((item, i) => (
                    <TreeBranch
                      key={item.id ?? i}
                      item={item}
                      index={i}
                      isLatest={i === visible.length - 1}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

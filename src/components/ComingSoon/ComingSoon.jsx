import { motion } from "framer-motion";
import "./ComingSoon.css";

const floatVariants = {
  animate: (i) => ({
    y: [0, -20, 0],
    x: [0, i % 2 === 0 ? 10 : -10, 0],
    rotate: [0, i % 2 === 0 ? 5 : -5, 0],
    transition: {
      duration: 6 + i * 1.2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  }),
};

const shapes = [
  { size: 80, top: "12%", left: "8%", opacity: 0.06 },
  { size: 120, top: "20%", right: "10%", opacity: 0.04 },
  { size: 60, bottom: "25%", left: "15%", opacity: 0.05 },
  { size: 100, bottom: "15%", right: "12%", opacity: 0.03 },
  { size: 50, top: "40%", left: "5%", opacity: 0.04 },
  { size: 90, top: "35%", right: "6%", opacity: 0.05 },
];

export default function ComingSoon({
  title = "This Page",
  section = "",
  icon,
}) {
  return (
    <section className="cs-section">
      <div className="cs-bg">
        {shapes.map((s, i) => (
          <motion.div
            key={i}
            className="cs-shape"
            custom={i}
            variants={floatVariants}
            animate="animate"
            style={{
              width: s.size,
              height: s.size,
              top: s.top,
              left: s.left,
              right: s.right,
              bottom: s.bottom,
              opacity: s.opacity,
            }}
          />
        ))}
      </div>

      <div className="cs-content">
        {section && (
          <motion.div
            className="cs-breadcrumb"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Home
            {section.split(" > ").map((s, i) => (
              <span key={i}>
                <span className="cs-breadcrumb-sep">/</span>
                {s}
              </span>
            ))}
          </motion.div>
        )}

        <motion.div
          className="cs-icon-wrap"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 15,
            delay: 0.3,
          }}
        >
          {icon ? (
            <span className="cs-icon">{icon}</span>
          ) : (
            <svg
              className="cs-icon-svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          )}
        </motion.div>

        <motion.h1
          className="cs-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {title}
        </motion.h1>

        <motion.div
          className="cs-line"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />

        <motion.p
          className="cs-subtitle"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          Coming Soon
        </motion.p>

        <motion.p
          className="cs-desc"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.6 }}
        >
          We&apos;re working on something amazing for this page.
          <br />
          Stay tuned for updates.
        </motion.p>

        <motion.div
          className="cs-dots"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          <span className="cs-dot cs-dot--1" />
          <span className="cs-dot cs-dot--2" />
          <span className="cs-dot cs-dot--3" />
        </motion.div>
      </div>
    </section>
  );
}

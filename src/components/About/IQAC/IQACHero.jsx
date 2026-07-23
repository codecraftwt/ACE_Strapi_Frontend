import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

export default function IQACHero() {
  return (
    <div className="iq-hero">
      <div className="iq-hero-shapes">
        <div className="iq-hero-shape iq-hero-shape-1" />
        <div className="iq-hero-shape iq-hero-shape-2" />
        <div className="iq-hero-shape iq-hero-shape-3" />
      </div>
      <motion.span
        className="iq-hero-tag"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        QUALITY ASSURANCE
      </motion.span>
      <motion.h1
        className="iq-hero-title"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.06, ease }}
      >
        Internal Quality Assurance Cell
      </motion.h1>
      <motion.div
        className="iq-hero-rule"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6, delay: 0.12, ease }}
      />
      <motion.p
        className="iq-hero-sub"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        Driving continuous improvement, academic excellence and institutional
        quality enhancement.
      </motion.p>
    </div>
  );
}

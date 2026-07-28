import { motion } from "framer-motion";
import { EASE } from "./placementUtils";

export default function PlacementHero() {
  return (
    <section className="plc-hero">
      <div className="plc-hero-noise" />

      <div className="plc-hero-content">
        <motion.div
          className="plc-hero-badge"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5, ease: EASE }}
        >
          KIT College of Engineering — Kalyan
        </motion.div>

        <motion.h1
          className="plc-hero-title"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.6, ease: EASE }}
        >
          Training &amp; Placement Cell
        </motion.h1>

        <motion.div
          className="plc-hero-line"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.45, duration: 0.7, ease: EASE }}
        />

        <motion.p
          className="plc-hero-subtitle"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5, ease: EASE }}
        >
          Bridging academic excellence with industry opportunity
        </motion.p>
      </div>
    </section>
  );
}

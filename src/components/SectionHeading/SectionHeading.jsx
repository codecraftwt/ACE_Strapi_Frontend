import { motion } from "framer-motion";
import "./SectionHeading.css";

export default function SectionHeading({ title, subtitle, light }) {
  return (
    <motion.div
      className={`section-heading ${light ? "section-heading--light" : ""}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
    >
      {title && <h2 className="section-heading__title">{title}</h2>}
      {subtitle && <p className="section-heading__subtitle">{subtitle}</p>}
      <div className="section-heading__divider" />
    </motion.div>
  );
}

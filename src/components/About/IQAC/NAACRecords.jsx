import { motion } from "framer-motion";
import config from "../../../config";

const ease = [0.22, 1, 0.36, 1];

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.1 },
  },
};

const cardUp = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease },
  },
};

export default function NAACRecords({ records }) {
  if (!records || records.length === 0) return null;

  return (
    <section className="iq-naac">
      {/* Banner Header */}
      <motion.div
        className="iq-naac-banner"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease }}
      >
        <div className="iq-naac-banner-bg">
          <div className="iq-naac-shape iq-naac-shape-1" />
          <div className="iq-naac-shape iq-naac-shape-2" />
        </div>
        <div className="iq-naac-banner-content">
          <div className="iq-naac-banner-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <div>
            <h2 className="iq-naac-banner-title">NAAC Records</h2>
            <p className="iq-naac-banner-sub">
              National Assessment and Accreditation Council — Certificates, Reports & Quality Documents
            </p>
          </div>
        </div>
        <span className="iq-naac-banner-count">{records.length} Documents</span>
      </motion.div>

      {/* Documents Grid */}
      <motion.div
        className="iq-naac-grid"
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
      >
        {records.map((rec, i) => {
          const href = rec.href?.startsWith("http")
            ? rec.href
            : `${config.BASE_URL}/${rec.href}`;
          const isImage =
            rec.href?.toLowerCase().endsWith(".jpg") ||
            rec.href?.toLowerCase().endsWith(".jpeg") ||
            rec.href?.toLowerCase().endsWith(".png");

          return (
            <motion.a
              key={rec.id || i}
              className="iq-naac-card"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              variants={cardUp}
              whileHover={{ y: -5, transition: { duration: 0.25 } }}
            >
              <span className="iq-naac-num">{String(i + 1).padStart(2, "0")}</span>
              <div className="iq-naac-card-body">
                <span className="iq-naac-card-title">{rec.title}</span>
                <span className="iq-naac-card-type">
                  {isImage ? "Image" : "PDF Document"}
                </span>
              </div>
              <div className="iq-naac-card-arrow">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </div>
            </motion.a>
          );
        })}
      </motion.div>
    </section>
  );
}

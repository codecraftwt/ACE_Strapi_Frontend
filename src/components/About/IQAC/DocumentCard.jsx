import { motion } from "framer-motion";
import config from "../../../config";

const ease = [0.22, 1, 0.36, 1];

export default function DocumentCard({ title, category, href, index = 0 }) {
  return (
    <motion.a
      className="iq-doc-card"
      href={href?.startsWith("http") ? href : `${config.BASE_URL}${href}`}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.06, ease }}
      whileHover={{ y: -3, transition: { duration: 0.25 } }}
    >
      <div className="iq-doc-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      </div>
      <div className="iq-doc-info">
        <span className="iq-doc-title">{title}</span>
        {category && <span className="iq-doc-badge">{category}</span>}
      </div>
      <div className="iq-doc-action">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      </div>
    </motion.a>
  );
}

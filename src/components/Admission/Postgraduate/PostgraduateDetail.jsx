import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

const backArrow = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5" /><path d="m12 19-7-7 7-7" />
  </svg>
);

const docIcon = (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" />
  </svg>
);

const linkIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);

/* ─── Document Card ─── */
function DocCard({ doc, index }) {
  const url = doc.documentLink;
  const isActive = url && url !== "#";

  return (
    <motion.a
      href={isActive ? url : undefined}
      target={isActive ? "_blank" : undefined}
      rel={isActive ? "noopener noreferrer" : undefined}
      className={`pg-doc ${!isActive ? "pg-doc-disabled" : ""}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.025, ease }}
      whileHover={isActive ? { x: 4 } : {}}
      style={{ cursor: isActive ? "pointer" : "default", textDecoration: "none", color: "inherit" }}
    >
      <div className="pg-doc-icon">{docIcon}</div>
      <span className="pg-doc-title">{doc.title}</span>
      {isActive && <span className="pg-doc-link">View {linkIcon}</span>}
    </motion.a>
  );
}

export default function PostgraduateDetail({ yearData, activeTab, setActiveTab, onBack }) {
  const tabs = yearData.tabs || [];

  return (
    <motion.div
      className="pg-detail"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.4, ease }}
    >
      {/* ─── Header ─── */}
      <div className="pg-detail-hero">
        <div className="pg-detail-hero-bg">
          <div className="pg-shape pg-shape-1" />
          <div className="pg-shape pg-shape-2" />
          <div className="pg-grid" />
        </div>
        <div className="pg-detail-hero-inner">
          <motion.button
            className="pg-back"
            onClick={onBack}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease }}
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.95 }}
          >
            {backArrow} Back to Admissions
          </motion.button>
          <motion.h1
            className="pg-detail-title"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease }}
          >
            Admission {yearData.year}
          </motion.h1>
          <motion.div
            className="pg-detail-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease }}
          />
        </div>
      </div>

      <div className="pg-detail-body">
        <div className="pg-container">

          {/* ─── Tabs ─── */}
          {tabs.length > 0 && (
            <motion.div
              className="pg-tabs-bar"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15, ease }}
            >
              {tabs.map((tab, i) => (
                <button
                  key={tab.id}
                  className={`pg-pill ${activeTab === i ? "pg-pill-active" : ""}`}
                  onClick={() => setActiveTab(i)}
                >
                  {tab.tabName}
                </button>
              ))}
            </motion.div>
          )}

          {/* ─── Documents ─── */}
          {tabs[activeTab] && (
            <motion.div
              key={`docs-${activeTab}`}
              className="pg-docs-section"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease }}
            >
              <div className="pg-docs-header">
                <h3 className="pg-docs-title">
                  {tabs[activeTab].tabName}
                  <span className="pg-docs-count">{tabs[activeTab].documents?.length || 0} documents</span>
                </h3>
              </div>
              <div className="pg-docs-list">
                {(tabs[activeTab].documents || []).map((doc, i) => (
                  <DocCard key={doc.id} doc={doc} index={i} />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

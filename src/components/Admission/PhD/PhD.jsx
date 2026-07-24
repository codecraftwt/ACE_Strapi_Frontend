import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import "./PhD.css";

const ease = [0.22, 1, 0.36, 1];

/* ═══ SVG Icons ═══ */
const flaskIcon = (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 3h6" /><path d="M10 3v7.4a2 2 0 0 1-.5 1.3L4 16.5a2 2 0 0 0-.5 1.5V19a1 1 0 0 0 1 1h15a1 1 0 0 0 1-1v-1a2 2 0 0 0-.5-1.5l-5.5-4.8A2 2 0 0 1 14 10.4V3" />
  </svg>
);

const formIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" />
  </svg>
);

const linkIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);

const downloadIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const closeIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);

const arrow = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
);

const usersIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const centerIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
  </svg>
);

const rulesIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const checkIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const documentIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" />
  </svg>
);

const bookIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
  </svg>
);

/* ═══ Tabs Config ═══ */
const TABS = [
  { id: "admission", label: "Admission Forms", icon: formIcon },
  { id: "research", label: "Research Centers", icon: centerIcon },
  { id: "rules", label: "Rules & Regulations", icon: rulesIcon },
];

/* ═══ Loading / Error ═══ */
function Loading() {
  return (
    <div className="phd-loading">
      <div className="phd-loading-spinner" />
      <span>Loading Ph.D Program...</span>
    </div>
  );
}

function ErrorMsg({ msg }) {
  return <div className="phd-error">{msg}</div>;
}

/* ═══════════════════════════════════════════════════════════════════════════
   MODAL
   ═══════════════════════════════════════════════════════════════════════════ */
function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="phd-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            className="phd-modal-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="phd-modal"
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="phd-modal-close" onClick={onClose}>{closeIcon}</button>
              {children}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN PhD COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
export default function PhD({ initialTab }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab || "admission");

  useEffect(() => {
    const url = `${config.BASE_URL}/api/admission?populate[phdProgram][populate][phdAdmission][populate]=*&populate[phdProgram][populate][rulesAndRegulation][populate]=*&populate[phdProgram][populate][researchCenters][populate]=*`;
    fetch(url)
      .then((r) => { if (!r.ok) throw new Error("Failed to load"); return r.json(); })
      .then((d) => setData(d.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="phd"><Loading /></div>;
  if (error) return <div className="phd"><ErrorMsg msg={error} /></div>;
  if (!data?.phdProgram) return <div className="phd"><ErrorMsg msg="No Ph.D program data found." /></div>;

  const { phdAdmission, rulesAndRegulation, researchCenters } = data.phdProgram;
  const admissionItems = phdAdmission?.items || [];
  const rulesItems = rulesAndRegulation?.items || [];
  const centers = researchCenters || [];

  const totalDocs = admissionItems.length + rulesItems.length + centers.filter(c => c.documentLink).length;

  return (
    <motion.div
      className="phd"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* ═══ HERO ═══ */}
      <div className="phd-hero">
        <div className="phd-hero-bg">
          <div className="phd-shape phd-shape-1" />
          <div className="phd-shape phd-shape-2" />
          <div className="phd-shape phd-shape-3" />
          <div className="phd-grid" />
        </div>
        <div className="phd-hero-inner">
          <motion.div
            className="phd-hero-icon"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease }}
          >
            {flaskIcon}
          </motion.div>
          <motion.h1
            className="phd-hero-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease }}
          >
            Ph.D Program
          </motion.h1>
          <motion.div
            className="phd-hero-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
          />
          <motion.p
            className="phd-hero-sub"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease }}
          >
            Explore doctoral research programs, access admission forms, and discover
            research centers with distinguished faculty guides.
          </motion.p>

          <motion.div
            className="phd-hero-stats"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.35, ease }}
          >
            <div className="phd-hero-stat">
              <span className="phd-hero-stat-num">{centers.length}</span>
              <span className="phd-hero-stat-label">Research Centers</span>
            </div>
            <div className="phd-hero-stat-div" />
            <div className="phd-hero-stat">
              <span className="phd-hero-stat-num">
                {centers.reduce((s, c) => s + (c.guides?.length || 0), 0)}
              </span>
              <span className="phd-hero-stat-label">Faculty Guides</span>
            </div>
            <div className="phd-hero-stat-div" />
            <div className="phd-hero-stat">
              <span className="phd-hero-stat-num">{totalDocs}</span>
              <span className="phd-hero-stat-label">Documents</span>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="phd-float phd-float-1"
          animate={{ y: [0, -8, 0], rotate: [0, 3, -3, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          {documentIcon}
        </motion.div>
        <motion.div
          className="phd-float phd-float-2"
          animate={{ y: [0, 10, 0], rotate: [0, -4, 4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        >
          {usersIcon}
        </motion.div>
      </div>

      {/* ═══ TAB NAVIGATION ═══ */}
      <div className="phd-tab-bar-wrap">
        <div className="phd-container">
          <div className="phd-tab-bar">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                className={`phd-tab ${activeTab === tab.id ? "phd-tab-active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="phd-tab-icon">{tab.icon}</span>
                <span className="phd-tab-label">{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div className="phd-tab-indicator" layoutId="phd-tab" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ CONTENT ═══ */}
      <div className="phd-content">
        <div className="phd-container">
          <AnimatePresence mode="wait">
            {activeTab === "admission" && (
              <motion.div
                key="admission"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease }}
              >
                <AdmissionView items={admissionItems} />
              </motion.div>
            )}
            {activeTab === "research" && (
              <motion.div
                key="research"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease }}
              >
                <ResearchView centers={centers} />
              </motion.div>
            )}
            {activeTab === "rules" && (
              <motion.div
                key="rules"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease }}
              >
                <RulesView items={rulesItems} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ADMISSION VIEW
   ═══════════════════════════════════════════════════════════════════════════ */
function AdmissionView({ items }) {
  return (
    <div className="phd-section">
      <div className="phd-section-head">
        <motion.span
          className="phd-tag"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          APPLICATION FORMS
        </motion.span>
        <motion.h2
          className="phd-section-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          Ph.D Admission Forms
        </motion.h2>
        <motion.p
          className="phd-section-sub"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
        >
          Download the official Ph.D application form to begin your doctoral admission process.
        </motion.p>
      </div>

      {items.length === 0 ? (
        <div className="phd-empty">No admission forms available at this time.</div>
      ) : (
        <div className="phd-form-cards">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              className="phd-form-card phd-glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.08, ease }}
            >
              <div className="phd-form-card-top">
                <div className="phd-form-card-icon">{formIcon}</div>
                <div className="phd-form-card-body">
                  <h3 className="phd-form-card-title">{item.title}</h3>
                  <p className="phd-form-card-desc">
                    Official Ph.D admission application form. Download and fill out to apply.
                  </p>
                </div>
              </div>
              <div className="phd-form-card-actions">
                {item.formLink && (
                  <a
                    href={item.formLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="phd-btn phd-btn-primary"
                  >
                    {downloadIcon}
                    <span>Download Form</span>
                  </a>
                )}
                {item.formLink && (
                  <a
                    href={item.formLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="phd-btn phd-btn-ghost"
                  >
                    {linkIcon}
                    <span>Open Link</span>
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <motion.div
        className="phd-info-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <div className="phd-info-icon">{checkIcon}</div>
        <div>
          <h4 className="phd-info-title">How to Apply</h4>
          <p className="phd-info-text">
            Download the application form, fill it out completely, and submit it along with the required
            documents to the Ph.D. research center of your choice.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   RESEARCH CENTER VIEW — Cards + Popup Modal
   ═══════════════════════════════════════════════════════════════════════════ */
function ResearchView({ centers }) {
  const [modalCenter, setModalCenter] = useState(null);

  return (
    <div className="phd-section">
      <div className="phd-section-head">
        <motion.span
          className="phd-tag"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          RESEARCH CENTERS
        </motion.span>
        <motion.h2
          className="phd-section-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          Ph.D Research Centers
        </motion.h2>
        <motion.p
          className="phd-section-sub"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
        >
          Explore our accredited research centers and distinguished faculty guides. Click any center to view details.
        </motion.p>
      </div>

      {centers.length === 0 ? (
        <div className="phd-empty">No research centers available.</div>
      ) : (
        <div className="phd-center-grid">
          {centers.map((center, i) => {
            const guideCount = center.guides?.length || 0;
            return (
              <motion.div
                key={center.id}
                className="phd-center-card phd-glass-card"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.07, ease }}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setModalCenter(center)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setModalCenter(center)}
              >
                <div className="phd-center-card-shine" />
                <div className="phd-center-card-num">{String(i + 1).padStart(2, "0")}</div>
                <div className="phd-center-card-icon">{centerIcon}</div>
                <h3 className="phd-center-card-name">{center.centerName}</h3>
                <div className="phd-center-card-meta">
                  <span className="phd-center-card-guide-count">
                    {usersIcon} {guideCount} Guide{guideCount !== 1 ? "s" : ""}
                  </span>
                  {center.documentLink && (
                    <span className="phd-center-card-doc-badge">{documentIcon} Document</span>
                  )}
                </div>
                <div className="phd-center-card-cta">
                  View Details {arrow}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ═══ MODAL ═══ */}
      <Modal isOpen={!!modalCenter} onClose={() => setModalCenter(null)}>
        {modalCenter && (
          <div className="phd-modal-content">
            <div className="phd-modal-header">
              <div className="phd-modal-header-icon">{centerIcon}</div>
              <div>
                <h2 className="phd-modal-title">{modalCenter.centerName}</h2>
                <span className="phd-modal-meta">
                  {modalCenter.guides?.length || 0} Faculty Guide{(modalCenter.guides?.length || 0) !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            {modalCenter.documentLink && (
              <a
                href={modalCenter.documentLink}
                target="_blank"
                rel="noopener noreferrer"
                className="phd-btn phd-btn-primary phd-modal-doc-btn"
              >
                {downloadIcon}
                <span>View Center Document</span>
              </a>
            )}

            {modalCenter.guides && modalCenter.guides.length > 0 && (
              <div className="phd-modal-guides">
                <h4 className="phd-modal-guides-title">
                  {usersIcon} Faculty Guides
                </h4>
                <div className="phd-modal-guides-table">
                  <div className="phd-modal-guides-head">
                    <span className="phd-modal-th phd-modal-th-num">Sr. No.</span>
                    <span className="phd-modal-th phd-modal-th-name">Faculty Name</span>
                  </div>
                  {modalCenter.guides.map((guide, gi) => (
                    <motion.div
                      key={guide.id}
                      className="phd-modal-guides-row"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: gi * 0.04 }}
                    >
                      <span className="phd-modal-td phd-modal-td-num">{guide.srNo}</span>
                      <span className="phd-modal-td phd-modal-td-name">{guide.name}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   RULES & REGULATIONS VIEW — Attractive Cards
   ═══════════════════════════════════════════════════════════════════════════ */
function RulesView({ items }) {
  return (
    <div className="phd-section">
      <div className="phd-section-head">
        <motion.span
          className="phd-tag"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          RULES & REGULATIONS
        </motion.span>
        <motion.h2
          className="phd-section-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          Ph.D Rules & Guidelines
        </motion.h2>
        <motion.p
          className="phd-section-sub"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
        >
          Review the official rules and guidelines governing the Ph.D program at KITCOEK.
        </motion.p>
      </div>

      {items.length === 0 ? (
        <div className="phd-empty">No rules and regulations available.</div>
      ) : (
        <div className="phd-rules-grid">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              className="phd-rules-card phd-glass-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.08, ease }}
            >
              <div className="phd-rules-card-shine" />
              <div className="phd-rules-card-accent" />
              <div className="phd-rules-card-head">
                <div className="phd-rules-card-num">{String(i + 1).padStart(2, "0")}</div>
                <div className="phd-rules-card-icon-wrap">
                  <div className="phd-rules-card-icon">{rulesIcon}</div>
                </div>
              </div>
              <h3 className="phd-rules-card-title">{item.title}</h3>
              <p className="phd-rules-card-desc">
                Official guidelines and regulations for the Ph.D program. Please review carefully before proceeding.
              </p>
              {item.fileLink && (
                <a
                  href={item.fileLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="phd-btn phd-btn-primary phd-rules-card-btn"
                >
                  {bookIcon}
                  <span>View Document</span>
                </a>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* <motion.div
        className="phd-info-card phd-info-card-warning"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <div className="phd-info-icon phd-info-icon-warning">{rulesIcon}</div>
        <div>
          <h4 className="phd-info-title">Important Notice</h4>
          <p className="phd-info-text">
            All Ph.D candidates must adhere to the rules and regulations set forth by the institution.
            Non-compliance may result in disciplinary action.
          </p>
        </div>
      </motion.div> */}
    </div>
  );
}

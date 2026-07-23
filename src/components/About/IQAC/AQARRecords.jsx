import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const overlay = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalAnim = {
  hidden: { opacity: 0, y: 40, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: 30,
    scale: 0.96,
    transition: { duration: 0.25 },
  },
};

function groupByTitle(files) {
  const groups = {};
  files.forEach((file) => {
    const key = file.Title || "Other Documents";
    if (!groups[key]) groups[key] = [];
    groups[key].push(file);
  });
  return groups;
}

export default function AQARRecords({ files, isOpen, onClose }) {
  const [openGroups, setOpenGroups] = useState({});

  if (!files || files.length === 0) return null;

  const groups = groupByTitle(files);

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="iq-modal-overlay"
          variants={overlay}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
        >
          <motion.div
            className="iq-modal"
            variants={modalAnim}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="iq-modal-header">
              <div style={{ display: "flex", alignItems: "baseline" }}>
                <h3 className="iq-modal-header-title">AQAR Records</h3>
                <span className="iq-modal-header-count">
                  {files.length} document{files.length !== 1 ? "s" : ""}
                </span>
              </div>
              <button className="iq-modal-close" onClick={onClose}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="iq-modal-body">
              <div className="iq-modal-accordion">
                {Object.entries(groups).map(([title, docs], i) => {
                  const groupOpen = !!openGroups[title];
                  return (
                    <motion.div
                      key={title}
                      className={`iq-modal-acc-item ${groupOpen ? "iq-modal-acc-item-open" : ""}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.06 }}
                    >
                      <button
                        className="iq-modal-acc-header"
                        onClick={() => toggleGroup(title)}
                      >
                        <div className="iq-modal-acc-icon">
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                          >
                            <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
                          </svg>
                        </div>
                        <div className="iq-modal-acc-info">
                          <span className="iq-modal-acc-title">{title}</span>
                          <span className="iq-modal-acc-count">
                            {docs.length} document{docs.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="iq-modal-acc-toggle">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </div>
                      </button>

                      <div className="iq-modal-acc-body">
                        <div className="iq-modal-acc-inner">
                          <div className="iq-modal-acc-content">
                            {docs.map((file, j) => (
                              <motion.a
                                key={file.id || j}
                                className="iq-modal-doc"
                                href={file.Link}
                                target="_blank"
                                rel="noopener noreferrer"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.25,
                                  delay: j * 0.04,
                                }}
                              >
                                <div className="iq-modal-doc-icon">
                                  <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                  >
                                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                  </svg>
                                </div>
                                <div className="iq-modal-doc-info">
                                  <span className="iq-modal-doc-name">
                                    {file.File_Name}
                                  </span>
                                </div>
                                <div className="iq-modal-doc-action">
                                  <span>View PDF</span>
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                  </svg>
                                </div>
                              </motion.a>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

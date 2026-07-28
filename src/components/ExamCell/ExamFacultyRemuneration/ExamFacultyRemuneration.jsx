import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import config from "../../../config";
import PdfViewer from "../../common/PdfViewer/PdfViewer";
import "../../common/SharedButtons/SharedButtons.css";
import "./ExamFacultyRemuneration.css";

const ease = [0.22, 1, 0.36, 1];

function isPdf(url) {
  return url?.toLowerCase().endsWith(".pdf");
}

function isExcel(url) {
  return url?.toLowerCase().endsWith(".xls") || url?.toLowerCase().endsWith(".xlsx");
}

function getFileName(url) {
  return url?.split("/").pop() || "download";
}

async function forceDownload(url) {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = getFileName(url);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  } catch (e) {
    console.error("Download failed:", e);
    window.open(url, "_blank");
  }
}

export default function ExamFacultyRemuneration() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/exam-cell?populate[facultyRemuneration][populate]=*`
        );
        const json = await res.json();
        setData(json.data);
      } catch (e) {
        console.error("ExamFacultyRemuneration fetch error:", e);
        setError("Failed to load faculty remuneration data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const forms = data?.facultyRemuneration || [];

  if (loading) {
    return (
      <div className="efr-loading">
        <div className="efr-spinner" />
        <p>Loading Faculty Remuneration Forms...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="efr-loading">
        <p className="efr-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="efr">
      {/* ─── Hero ─── */}
      <section className="efr-hero">
        <div className="efr-hero-bg">
          <div className="efr-orb efr-orb-1" />
          <div className="efr-orb efr-orb-2" />
          <div className="efr-orb efr-orb-3" />
          <div className="efr-dots" />
          <div className="efr-line-accent efr-line-1" />
          <div className="efr-line-accent efr-line-2" />
        </div>

        <div className="efr-hero-inner">
          <motion.span
            className="efr-tag"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            EXAM CELL
          </motion.span>

          <motion.h1
            className="efr-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease }}
          >
            Faculty{" "}
            <span className="efr-hero-highlight">Remuneration</span>
          </motion.h1>

          <motion.div
            className="efr-hero-divider"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.12, ease }}
          />

          <motion.p
            className="efr-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            Remuneration bill forms and formats for examination duties
          </motion.p>
        </div>
      </section>

      {/* ─── Content ─── */}
      <section className="efr-content">
        <div className="efr-container">
          <motion.div
            className="efr-section-header"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.3, ease }}
          >
            <span className="efr-section-label">FORMS &amp; DOCUMENTS</span>
            <h2 className="efr-section-title">Remuneration Formats</h2>
            <div className="efr-section-rule" />
          </motion.div>

          <div className="efr-grid">
            <AnimatePresence>
              {forms.length > 0 ? (
                forms.map((form, idx) => {
                  const canView = isPdf(form.fileUrl);
                  return (
                    <motion.div
                      key={form.id}
                      className="efr-card"
                      initial={{ opacity: 0, y: 28 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.35 + idx * 0.08,
                        ease,
                      }}
                    >
                      <div className="efr-card-inner">
                        {/* Number */}
                        <div className="efr-card-num">
                          {String(idx + 1).padStart(2, "0")}
                        </div>

                        {/* Info */}
                        <div className="efr-card-info">
                          <h3 className="efr-card-title">{form.title}</h3>
                          <span className="efr-card-type">
                            {canView ? "PDF Document" : isExcel(form.fileUrl) ? "Excel Spreadsheet" : "Document"}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="efr-card-actions">
                          {canView && (
                            <button
                              className="btn-skew"
                              onClick={() => setActivePdf(form)}
                            >
                              <svg
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                              <span>View</span>
                            </button>
                          )}
                          {isExcel(form.fileUrl) ? (
                            <button
                              className="download-btn"
                              onClick={() => forceDownload(form.fileUrl)}
                            >
                              <span className="download-btn-slide" />
                              <span className="download-btn-docs">
                                <svg
                                  width="15"
                                  height="15"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                  <polyline points="7 10 12 15 17 10" />
                                  <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                Download Excel
                              </span>
                            </button>
                          ) : (
                            <a
                              href={form.fileUrl}
                              download
                              className="download-btn"
                            >
                              <span className="download-btn-slide" />
                              <span className="download-btn-docs">
                                <svg
                                  width="15"
                                  height="15"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                  <polyline points="7 10 12 15 17 10" />
                                  <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                Download
                              </span>
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <motion.div
                  className="efr-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  <svg
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="efr-empty-icon"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                  <p>No Remuneration forms found.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <PdfViewer
        url={activePdf?.fileUrl}
        title={activePdf?.title}
        onClose={() => setActivePdf(null)}
      />
    </div>
  );
}

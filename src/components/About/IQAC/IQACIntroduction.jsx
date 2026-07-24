import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

export default function IQACIntroduction({ introText, ssrHref }) {
  const [expanded, setExpanded] = useState(false);
  const objectiveRef = useRef(null);
  const objectiveInView = useInView(objectiveRef, { once: true, margin: "-80px" });

  const splitIntro = (text) => {
    if (!text) return { firstPara: "", restParas: [], objective: "" };
    const parts = text.split(/\n\n+/).filter(Boolean);
    const objectiveIdx = parts.findIndex((p) =>
      p.trim().startsWith("Objective")
    );
    if (objectiveIdx > -1) {
      const beforeObj = parts.slice(0, objectiveIdx);
      return {
        firstPara: beforeObj[0] || "",
        restParas: beforeObj.slice(1),
        objective: parts.slice(objectiveIdx).join("\n\n"),
      };
    }
    return {
      firstPara: parts[0] || "",
      restParas: parts.slice(1),
      objective: "",
    };
  };

  const { firstPara, restParas, objective } = splitIntro(introText);

  return (
    <>
      {/* ═══ ABOUT IQAC — Slider Panel ═══ */}
      <motion.div
        className="iq-section-label"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease }}
      >
        <span>About IQAC</span>
      </motion.div>

      <div className="iq-slider-panel">
        {/* First paragraph — full width, always visible */}
        <div className="iq-slider-first">
          <div className="iq-slider-first-inner">
            {firstPara && <p>{firstPara}</p>}
          </div>

          {/* Continue trigger */}
          {!expanded && restParas.length > 0 && (
            <motion.button
              className="iq-slider-trigger"
              onClick={() => setExpanded(true)}
              whileHover={{ x: 4, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.97 }}
            >
              <span>Continue Reading</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </motion.button>
          )}
        </div>

        {/* Sliding panel — slides in from right */}
        <AnimatePresence>
          {expanded && restParas.length > 0 && (
            <motion.div
              className="iq-slider-expanded"
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{
                x: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.4, ease: "easeOut" },
              }}
            >
              <div className="iq-slider-expanded-header">
                <span className="iq-slider-expanded-label">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    style={{ opacity: 0.5 }}
                  >
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  Continue reading about IQAC
                </span>
                <button
                  className="iq-slider-close-btn"
                  onClick={() => setExpanded(false)}
                  aria-label="Collapse"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </button>
              </div>
              <div className="iq-slider-expanded-body">
                {restParas.map((para, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.15 + i * 0.08,
                      ease,
                    }}
                  >
                    {para}
                  </motion.p>
                ))}
              </div>
              {ssrHref && (
                <motion.div
                  className="iq-slider-expanded-footer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  <a
                    href={`https://www.kitcoek.in/${ssrHref}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="iq-book-ssr-btn"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M4 16V4h8l4 4v8a1 1 0 01-1 1H5a1 1 0 01-1-1z" />
                      <path d="M12 3v5h5" />
                    </svg>
                    View SSR Document
                  </a>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* SSR button when there are no extra paragraphs */}
        {restParas.length === 0 && ssrHref && (
          <div className="iq-slider-first" style={{ marginTop: 12 }}>
            <a
              href={`https://www.kitcoek.in/${ssrHref}`}
              target="_blank"
              rel="noopener noreferrer"
              className="iq-book-ssr-btn"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M4 16V4h8l4 4v8a1 1 0 01-1 1H5a1 1 0 01-1-1z" />
                <path d="M12 3v5h5" />
              </svg>
              View SSR Document
            </a>
          </div>
        )}
      </div>

      {/* ═══ OBJECTIVE — Arrow Shape (scroll-triggered) ═══ */}
      {objective && (
        <div ref={objectiveRef} className="iq-objective-section">
          <div className="iq-objective-arrow-wrapper">
            <svg
              className="iq-objective-svg"
              viewBox="0 0 1000 180"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Arrow outline — draws on scroll */}
              <path
                className={`iq-objective-arrow-path ${
                  objectiveInView ? "iq-draw-active" : ""
                }`}
                d="M 10 10 L 880 10 L 960 90 L 880 170 L 10 170 Z"
                fill="none"
                stroke="var(--iq-orange)"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Arrow fill — fades in after draw */}
              <path
                className={`iq-objective-arrow-fill ${
                  objectiveInView ? "iq-fill-active" : ""
                }`}
                d="M 10 10 L 880 10 L 960 90 L 880 170 L 10 170 Z"
                fill="var(--iq-card)"
                stroke="var(--iq-orange)"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </svg>
            <div
              className={`iq-objective-content ${
                objectiveInView ? "iq-content-active" : ""
              }`}
            >
              <div className="iq-objective-header">
                <div className="iq-objective-icon">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                </div>
                <h3 className="iq-objective-title">Objective</h3>
              </div>
              <div className="iq-objective-text">
                {objective
                  .split("\n\n")
                  .filter(Boolean)
                  .map((para, i) => (
                    <p key={i}>{para.replace(/^Objective\s*/, "")}</p>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

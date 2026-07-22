import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { motion, useInView } from "framer-motion";
import config from "../../../config";
import "./IQAC.css";

const ease = [0.22, 1, 0.36, 1];

function FadeUp({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

export default function IQAC() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/about?populate[iqac][populate]=*`
        );
        setData(res.data?.iqac || null);
      } catch (err) {
        console.error("IQAC fetch error:", err);
        setError("Failed to load IQAC data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const splitIntro = (text) => {
    if (!text) return [];
    const parts = text.split(/\n\n+/);
    const objectiveIdx = parts.findIndex((p) => p.startsWith("Objective"));
    if (objectiveIdx > -1) {
      return [
        parts.slice(0, objectiveIdx).join("\n\n"),
        parts.slice(objectiveIdx).join("\n\n"),
      ];
    }
    return [parts.join("\n\n"), ""];
  };

  const [introBody, objectiveBlock] = splitIntro(data?.introductionText);

  return (
    <section className="iq">
      <div className="iq-glow iq-glow-a" />
      <div className="iq-glow iq-glow-b" />

      {/* ─── Hero ─── */}
      <div className="iq-hero">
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
          Ensuring continuous quality enhancement and academic excellence
        </motion.p>
      </div>

      {/* ─── Loading / Error ─── */}
      {loading && (
        <div className="iq-status">
          <div className="iq-spinner" />
        </div>
      )}
      {error && <p className="iq-status iq-err">{error}</p>}

      {/* ─── Content ─── */}
      {!loading && !error && data && (
        <div className="iq-content">

          {/* Introduction */}
          {introBody && (
            <FadeUp className="iq-intro-section">
              <div className="iq-section-label">
                <span>About IQAC</span>
              </div>
              <div className="iq-intro-card">
                <div className="iq-intro-text">
                  {introBody.split("\n\n").filter(Boolean).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
                {data.ssrDocumentHref && (
                  <a
                    href={`https://www.kitcoek.in/${data.ssrDocumentHref}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="iq-ssr-btn"
                  >
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M4 16V4h8l4 4v8a1 1 0 01-1 1H5a1 1 0 01-1-1z" />
                      <path d="M12 3v5h5" />
                    </svg>
                    View SSR Document
                  </a>
                )}
              </div>
            </FadeUp>
          )}

          {/* Objective */}
          {objectiveBlock && (
            <FadeUp className="iq-objective-section" delay={0.08}>
              <div className="iq-section-label">
                <span>Objective</span>
              </div>
              <div className="iq-objective-card">
                <div className="iq-objective-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#B88A32" strokeWidth="1.5">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                </div>
                <div className="iq-objective-text">
                  {objectiveBlock.split("\n\n").filter(Boolean).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            </FadeUp>
          )}

          {/* IQAC Links */}
          {data.iqacLinks?.length > 0 && (
            <FadeUp className="iq-links-section" delay={0.1}>
              <div className="iq-section-label">
                <span>Quick Links</span>
              </div>
              <div className="iq-links-grid">
                {data.iqacLinks.map((link, i) => (
                  <motion.a
                    key={link.id}
                    href={
                      link.href.startsWith("http")
                        ? link.href
                        : link.href.endsWith(".pdf")
                          ? `https://www.kitcoek.in/${link.href}`
                          : `/${link.href}`
                    }
                    target={
                      link.href.startsWith("http") || link.href.endsWith(".pdf")
                        ? "_blank"
                        : "_self"
                    }
                    rel="noopener noreferrer"
                    className="iq-link-card"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: i * 0.06, ease }}
                    whileHover={{ y: -4, transition: { duration: 0.25, ease } }}
                  >
                    <div className="iq-link-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M6 10h8M10 6l4 4-4 4" />
                      </svg>
                    </div>
                    <span className="iq-link-title">{link.title}</span>
                  </motion.a>
                ))}
              </div>
            </FadeUp>
          )}

          {/* NAAC Records */}
          {data.naacRecords?.length > 0 && (
            <FadeUp className="iq-records-section" delay={0.12}>
              <div className="iq-section-label">
                <span>NAAC Records</span>
              </div>
              <div className="iq-records-grid">
                {data.naacRecords.map((rec, i) => (
                  <motion.a
                    key={rec.id}
                    href={`https://www.kitcoek.in/${rec.href}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="iq-record-card"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: i * 0.04, ease }}
                    whileHover={{ y: -4, transition: { duration: 0.25, ease } }}
                  >
                    <div className="iq-record-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M4 16V4h8l4 4v8a1 1 0 01-1 1H5a1 1 0 01-1-1z" />
                        <path d="M12 3v5h5" />
                      </svg>
                    </div>
                    <div className="iq-record-info">
                      <span className="iq-record-title">{rec.title}</span>
                      <span className="iq-record-badge">PDF</span>
                    </div>
                  </motion.a>
                ))}
              </div>
            </FadeUp>
          )}

        </div>
      )}
    </section>
  );
}

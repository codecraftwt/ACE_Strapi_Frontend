import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const ease = [0.22, 1, 0.36, 1];

export default function IQACIntroduction({ introText, ssrHref }) {
  const navigate = useNavigate();

  const splitIntro = (text) => {
    if (!text) return { body: "", objective: "" };
    const parts = text.split(/\n\n+/);
    const objectiveIdx = parts.findIndex((p) =>
      p.trim().startsWith("Objective")
    );
    if (objectiveIdx > -1) {
      return {
        body: parts.slice(0, objectiveIdx).join("\n\n"),
        objective: parts.slice(objectiveIdx).join("\n\n"),
      };
    }
    return { body: parts.join("\n\n"), objective: "" };
  };

  const { body, objective } = splitIntro(introText);

  return (
    <div className="iq-intro-col">
      <motion.div
        className="iq-section-label"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease }}
      >
        <span>About IQAC</span>
      </motion.div>

      {body && (
        <motion.div
          className="iq-intro-card"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease }}
        >
          <div className="iq-intro-text">
            {body
              .split("\n\n")
              .filter(Boolean)
              .map((para, i) => (
                <p key={i}>{para}</p>
              ))}
          </div>
          {ssrHref && (
            <a
              href={`https://www.kitcoek.in/${ssrHref}`}
              target="_blank"
              rel="noopener noreferrer"
              className="iq-ssr-btn"
            >
              <svg
                width="18"
                height="18"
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
          )}
        </motion.div>
      )}

      {objective && (
        <motion.div
          className="iq-objective-card"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1, ease }}
        >
          <div className="iq-objective-header">
            <div className="iq-objective-icon">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#F97316"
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
        </motion.div>
      )}

      <motion.button
        className="iq-committee-cta"
        onClick={() => navigate("/iqac-committee")}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.15, ease }}
        whileHover={{ y: -3, transition: { duration: 0.25 } }}
      >
        <div className="iq-committee-cta-info">
          <span className="iq-committee-cta-label">IQAC Committee</span>
          <span className="iq-committee-cta-text">
            Meet the quality assurance team driving institutional excellence.
          </span>
        </div>
        <span className="iq-committee-cta-arrow">
          Explore Committee Members →
        </span>
      </motion.button>
    </div>
  );
}

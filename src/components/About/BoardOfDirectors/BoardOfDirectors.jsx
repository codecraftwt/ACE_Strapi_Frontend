import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../../config";
import "./BoardOfDirectors.css";

function extractText(blocks = []) {
  return blocks
    ?.map(block => block.children?.map(child => child.text).join(""))
    .join("\n");
}

export default function BoardOfDirectors() {
  const [chairman, setChairman] = useState(null);
  const [directors, setDirectors] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/about?populate[chairmanMessage][populate]=*&populate[boardOfDirectors][populate]=*`
        );
        setChairman(data.data?.chairmanMessage || null);
        setDirectors(data.data?.boardOfDirectors || []);
      } catch (err) {
        console.error("Board of Directors fetch error:", err);
      }
    }
    fetchData();
  }, []);

  const ease = [0.16, 1, 0.3, 1];

  const stagger = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 }
    }
  };

  const cardUp = {
    hidden: { opacity: 0, y: 30, scale: 0.96 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.65, ease }
    }
  };

  return (
    <section className="bod-section">
      <div className="bod-bg-pattern" />
      <div className="bod-container">

        {/* Header */}
        <motion.div
          className="bod-header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease }}
        >
          <span className="bod-label">LEADERSHIP</span>
          <h2 className="bod-title">Board of Directors</h2>
          <p className="bod-subtitle">
            Guiding the institution with vision and integrity
          </p>
        </motion.div>

        {/* Chairman Message */}
        {chairman && (
          <motion.div
            className="bod-chairman"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, ease }}
          >
            <div className="bod-chairman-photo">
              {chairman.photo?.url ? (
                <img
                  src={`${config.BASE_URL}${chairman.photo.url}`}
                  alt={chairman.photo.alternativeText || chairman.personName}
                  loading="lazy"
                />
              ) : (
                <div className="bod-chairman-placeholder">
                  {chairman.personName?.split(" ").map(w => w[0]).join("").slice(0, 2)}
                </div>
              )}
              <div className="bod-chairman-badge">
                <span>{chairman.designation}</span>
              </div>
            </div>
            <div className="bod-chairman-content">
              <div className="bod-quote-icon">
                <svg width="36" height="28" viewBox="0 0 36 28" fill="none">
                  <path d="M0 28V16.8C0 12.2667 1.06667 8.4 3.2 5.2C5.33333 2 8.53333 0 12.8 0L14.4 3.2C12.2667 3.73333 10.5333 4.8 9.2 6.4C7.86667 8 7.2 9.86667 7.2 12H14.4V28H0ZM21.6 28V16.8C21.6 12.2667 22.6667 8.4 24.8 5.2C26.9333 2 30.1333 0 34.4 0L36 3.2C33.8667 3.73333 32.1333 4.8 30.8 6.4C29.4667 8 28.8 9.86667 28.8 12H36V28H21.6Z" fill="currentColor"/>
                </svg>
              </div>
              <h3 className="bod-chairman-name">{chairman.personName}</h3>
              <div className="bod-chairman-divider" />
              {chairman.message && (
                <div className="bod-chairman-message">
                  {extractText(chairman.message).split("\n").filter(Boolean).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Directors Grid */}
        {directors.length > 0 && (
          <>
            <motion.div
              className="bod-divider-row"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="bod-divider-line" />
              <span>Our Directors</span>
              <div className="bod-divider-line" />
            </motion.div>

            <motion.div
              className="bod-grid"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
            >
              {directors.map((person) => {
                const imgUrl = person.photo?.url
                  ? `${config.BASE_URL}${person.photo.url}`
                  : null;
                return (
                  <motion.div
                    className="bod-card"
                    key={person.id}
                    variants={cardUp}
                  >
                    <div className="bod-card-inner">
                      <div className="bod-card-front">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={person.photo.alternativeText || person.personName}
                            loading="lazy"
                          />
                        ) : (
                          <div className="bod-card-avatar">
                            {person.personName?.split(" ").map(w => w[0]).join("").slice(0, 2)}
                          </div>
                        )}
                      </div>
                      <div className="bod-card-back">
                        {imgUrl && (
                          <img
                            src={imgUrl}
                            alt=""
                            className="bod-card-back-bg"
                            loading="lazy"
                          />
                        )}
                        <div className="bod-card-back-content">
                          <h4 className="bod-card-name">{person.personName}</h4>
                          <div className="bod-card-divider" />
                          <span className="bod-card-role">{person.designation}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </>
        )}

      </div>
    </section>
  );
}

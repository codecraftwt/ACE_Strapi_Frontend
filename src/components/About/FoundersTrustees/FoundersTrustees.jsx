import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../../config";
import "./FoundersTrustees.css";

export default function FoundersTrustees() {
  const [people, setPeople] = useState([]);

  useEffect(() => {
    async function fetchPeople() {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/about?populate[founderstrustees][populate]=*`
        );
        setPeople(data.data?.founderstrustees || []);
      } catch (err) {
        console.error("Founders fetch error:", err);
      }
    }
    fetchPeople();
  }, []);

  if (!people.length) return null;

  const ease = [0.16, 1, 0.3, 1];

  const stagger = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.07, delayChildren: 0.1 },
    },
  };

  const cardUp = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.7, ease },
    },
  };

  return (
    <section className="ft-section">
      <div className="ft-bg-pattern" />
      <div className="ft-container">
        <motion.div
          className="ft-header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease }}
        >
          <span className="ft-label">OUR LEGACY</span>
          <h2 className="ft-title">Founders &amp; Trustees</h2>
          <p className="ft-subtitle">
            The visionaries who laid the foundation of excellence
          </p>
        </motion.div>

        <motion.div
          className="ft-grid"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
        >
          {people.map((person) => {
            const initials = person.PersonName
              ?.split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2);

            const imgUrl = person.Photo?.url
              ? `${config.BASE_URL}${person.Photo.url}`
              : null;

            return (
              <motion.div
                className="ft-card"
                key={person.id}
                variants={cardUp}
              >
                <div className="ft-card-inner">
                  {/* FRONT — full photo only */}
                  <div className="ft-card-front">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={person.Photo.alternativeText || person.PersonName}
                        loading="lazy"
                      />
                    ) : (
                      <div className="ft-card-avatar">{initials}</div>
                    )}
                  </div>

                  {/* BACK — photo bg + name & designation */}
                  <div className="ft-card-back">
                    {imgUrl && (
                      <img
                        src={imgUrl}
                        alt=""
                        className="ft-card-back-bg"
                        loading="lazy"
                      />
                    )}
                    <div className="ft-card-back-content">
                      <h3 className="ft-card-name">{person.PersonName}</h3>
                      <div className="ft-card-divider" />
                      <span className="ft-card-role">{person.Designation}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

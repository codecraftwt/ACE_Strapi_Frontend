import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../../config";
import "./CollegeAdministration.css";

export default function CollegeAdministration() {
  const [people, setPeople] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/about?populate[collegeAdministration][populate]=*`
        );
        setPeople(data.data?.collegeAdministration || []);
      } catch (err) {
        console.error("College Administration fetch error:", err);
      }
    }
    fetchData();
  }, []);

  if (!people.length) return null;

  const director = people[0];
  const members = people.slice(1);

  const ease = [0.16, 1, 0.3, 1];

  const stagger = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.07, delayChildren: 0.15 }
    }
  };

  const cardUp = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.7, ease }
    }
  };

  return (
    <section className="ca">
      {/* HERO */}
      <div className="ca-hero">
        <motion.span
          className="ca-hero-label"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Administrative Directory
        </motion.span>
        <div className="ca-hero-line" />
        <p className="ca-hero-tagline">Office Administration Team</p>
      </div>

      {/* DIRECTOR FEATURE */}
      {director && (
        <div className="ca-director-section">
          <motion.div
            className="ca-director"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease }}
          >
            <div className="ca-director-photo">
              {director.photo?.url ? (
                <img
                  src={`${config.BASE_URL}${director.photo.url}`}
                  alt={director.photo.alternativeText || director.personName}
                  loading="lazy"
                />
              ) : (
                <div className="ca-photo-fallback">
                  {director.personName?.split(" ").map(w => w[0]).join("").slice(0, 2)}
                </div>
              )}
            </div>
            <div className="ca-director-info">
              <span className="ca-director-role">{director.designation}</span>
              <h2 className="ca-director-name">{director.personName}</h2>
              <div className="ca-director-divider" />
            </div>
          </motion.div>
        </div>
      )}

      {/* MEMBERS GRID */}
      {members.length > 0 && (
        <div className="ca-council-section">
          <div className="ca-section-label">
            <span>College Administration</span>
          </div>

          <motion.div
            className="ca-grid"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            {members.map((person) => {
              const imgUrl = person.photo?.url
                ? `${config.BASE_URL}${person.photo.url}`
                : null;
              return (
                <motion.div
                  className="ca-card"
                  key={person.id}
                  variants={cardUp}
                >
                  <div className="ca-card-inner">
                    <div className="ca-card-front">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={person.photo.alternativeText || person.personName}
                          loading="lazy"
                        />
                      ) : (
                        <div className="ca-photo-fallback">
                          {person.personName?.split(" ").map(w => w[0]).join("").slice(0, 2)}
                        </div>
                      )}
                    </div>
                    <div className="ca-card-back">
                      {imgUrl && (
                        <img
                          src={imgUrl}
                          alt=""
                          className="ca-card-back-bg"
                          loading="lazy"
                        />
                      )}
                      <div className="ca-card-back-content">
                        <h3 className="ca-card-name">{person.personName}</h3>
                        <div className="ca-card-divider" />
                        <span className="ca-card-role">{person.designation}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      )}
    </section>
  );
}

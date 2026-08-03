import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineUserGroup,
} from "react-icons/hi2";
import { EASE, sectionFade } from "./placementUtils";
import MagneticButton from "./MagneticButton";
import MediaImage from "../../common/MediaImage/MediaImage.jsx";

export default function PlacementTPO({ data }) {
  const [tpoIdx, setTpoIdx] = useState(0);
  const [tpoDir, setTpoDir] = useState(1);

  const tpoParagraphs = data.message
    ? data.message.split(/\n\n+/).filter(Boolean)
    : [];

  if (!data.tpoPhoto && tpoParagraphs.length === 0) return null;

  return (
    <motion.div
      className="plc-section"
      variants={sectionFade}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
    >
      <div className="plc-section-header">
        <motion.div
          className="plc-section-icon"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        >
          <HiOutlineUserGroup />
        </motion.div>
        <div>
          <h2 className="plc-section-title">Message from the TPO</h2>
          <p className="plc-section-sub">
            Guiding students toward successful careers
          </p>
        </div>
      </div>

      <div className="plc-tpo-testimonial">
        <div className="plc-tpo-blob plc-tpo-blob--1" />
        <div className="plc-tpo-blob plc-tpo-blob--2" />

        <div className="plc-tpo-quote-icon">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <path
              d="M20 28H12C12 24 14 20 18 18L20 22C18 23 17 25 17 27H20C21.1 27 22 27.9 22 29V35C22 36.1 21.1 37 20 37H13C11.9 37 11 36.1 11 35V29C11 22.4 16.4 17 23 17V14C12.5 14 4 22.5 4 33V37C4 39.2 5.8 41 8 41H20C22.2 41 24 39.2 24 37V29C24 27.9 23.1 27 22 27H20V28ZM40 28H32C32 24 34 20 38 18L40 22C38 23 37 25 37 27H40C41.1 27 42 27.9 42 29V35C42 36.1 41.1 37 40 37H33C31.9 37 31 36.1 31 35V29C31 22.4 36.4 17 43 17V14C32.5 14 24 22.5 24 33V37C24 39.2 25.8 41 28 41H40C42.2 41 44 39.2 44 37V29C44 27.9 43.1 27 42 27H40V28Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="plc-tpo-card-inner">
          {data.tpoPhoto && (
            <motion.div
              className="plc-tpo-profile"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6, ease: EASE }}
            >
              <div className="plc-tpo-photo-wrapper">
                <MediaImage url={data.tpoPhoto} alt={data.tpoName} className="plc-tpo-photo" />
                <div className="plc-tpo-photo-ring" />
                <div className="plc-tpo-photo-dot" />
              </div>
              <h3 className="plc-tpo-name">{data.tpoName}</h3>
              <div className="plc-tpo-role">{data.designation}</div>
              <div className="plc-tpo-contact">
                <a href={`mailto:${data.tpoEmail}`} className="plc-tpo-contact-link">
                  <HiOutlineEnvelope />
                  <span>{data.tpoEmail}</span>
                </a>
                <a href={`tel:${data.mobile}`} className="plc-tpo-contact-link">
                  <HiOutlinePhone />
                  <span>{data.mobile}</span>
                </a>
              </div>
            </motion.div>
          )}

          {tpoParagraphs.length > 0 && (
            <motion.div
              className="plc-tpo-message-area"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.35, duration: 0.6, ease: EASE }}
            >
              <div className="plc-tpo-slider-viewport">
                <AnimatePresence mode="wait" custom={tpoDir}>
                  <motion.div
                    key={tpoIdx}
                    custom={tpoDir}
                    variants={{
                      enter: (d) => ({ opacity: 0, x: d > 0 ? 50 : -50 }),
                      center: { opacity: 1, x: 0 },
                      exit: (d) => ({ opacity: 0, x: d > 0 ? -50 : 50 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.4, ease: EASE }}
                    className="plc-tpo-slide"
                  >
                    {tpoParagraphs[tpoIdx]
                      .split(/\n\n+/)
                      .filter(Boolean)
                      .map((para, pi, arr) => (
                        <p key={pi} style={{ margin: pi < arr.length - 1 ? "0 0 18px" : "0" }}>
                          {para}
                        </p>
                      ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="plc-tpo-nav">
                <MagneticButton
                  className="plc-tpo-nav-btn"
                  onClick={() => { setTpoDir(-1); setTpoIdx((i) => Math.max(0, i - 1)); }}
                  disabled={tpoIdx === 0}
                >
                  <HiOutlineChevronLeft />
                </MagneticButton>

                <div className="plc-tpo-dots">
                  {tpoParagraphs.map((_, i) => (
                    <button
                      key={i}
                      className={`plc-tpo-dot${i === tpoIdx ? " is-active" : ""}`}
                      onClick={() => { setTpoDir(i > tpoIdx ? 1 : -1); setTpoIdx(i); }}
                    />
                  ))}
                </div>

                <MagneticButton
                  className="plc-tpo-nav-btn"
                  onClick={() => { setTpoDir(1); setTpoIdx((i) => Math.min(tpoParagraphs.length - 1, i + 1)); }}
                  disabled={tpoIdx === tpoParagraphs.length - 1}
                >
                  <HiOutlineChevronRight />
                </MagneticButton>

                <span className="plc-tpo-counter">
                  {tpoIdx + 1} / {tpoParagraphs.length}
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../../config";
import "./AboutKitcoek.css";
import FoundersTrustees from "../FoundersTrustees/FoundersTrustees";

function extractText(blocks = []) {
  return blocks
    ?.map(block =>
      block.children
        ?.map(child => child.text)
        .join("")
    )
    .join("\n");
}

function splitIntoParagraphs(text) {
  if (!text) return ["", ""];
  const sentences = text.split(/(?<=[.!?])\s+/);
  const mid = Math.ceil(sentences.length / 2);
  return [sentences.slice(0, mid).join(" "), sentences.slice(mid).join(" ")];
}

export default function AboutKitcoek() {
  const [about, setAbout] = useState(null);
  const [logoUrl, setLogoUrl] = useState(null);

  useEffect(() => {
    async function fetchAbout() {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/about?populate[AboutKITCoEK][populate]=*`
        );
        setAbout(data.data);
      } catch (error) {
        console.log(error);
      }
    }
    fetchAbout();
  }, []);

  useEffect(() => {
    async function fetchLogo() {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/navbars?populate[logo]=true`
        );
        const logo = res.data?.[0]?.logo;
        if (logo?.url) {
          setLogoUrl(
            logo.url.startsWith("http")
              ? logo.url
              : `${config.BASE_URL}${logo.url}`
          );
        }
      } catch (error) {
        console.error("Logo fetch error:", error);
      }
    }
    fetchLogo();
  }, []);

  if (!about) return null;
  const content = about.AboutKITCoEK;

  const ease = [0.16, 1, 0.3, 1];

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 }
    }
  };

  const [para1, para2] = splitIntoParagraphs(
    content.AboutUs ? extractText(content.AboutUs) : ""
  );

  return (
    <div className="about-page">

      {/* ===== HERO ===== */}
      <section className="about-hero">
        <div className="hero-bg-orb hero-orb-1" />
        <div className="hero-bg-orb hero-orb-2" />
        <div className="hero-bg-orb hero-orb-3" />
        <div className="hero-content">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
          >
            About Aurora College
          </motion.h1>
          <motion.div
            className="hero-divider"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.5, ease }}
          />
        </div>

        {/* Gallery overlapping hero */}
        {content.Images?.length > 0 && (
          <motion.div
            className="hero-gallery"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease }}
          >
            {/* Left: Large featured image */}
            <div className="hero-gallery-main">
              <img
                src={`${config.BASE_URL}${content.Images[0].url}`}
                alt={content.Images[0].name || ""}
              />
            </div>
            {/* Right: 2x2 grid */}
            <div className="hero-gallery-grid">
              {content.Images.slice(1, 5).map((img, index) => (
                <motion.div
                  className="hero-gallery-card"
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 + index * 0.1, ease }}
                >
                  <img
                    src={`${config.BASE_URL}${img.url}`}
                    alt={img.name || ""}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </section>

      {/* ===== MAIN CONTENT ===== */}
      <section className="about-kit-section">
        <div className="about-kit-container">

          {/* ABOUT US — Two column: para1 + logo, then para2 full width */}
          {content.AboutUs && (
            <motion.section
              className="about-description-section"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={fadeInUp}
            >
              {/* Row 1: Paragraph 1 + Logo */}
              <div className="about-row-split">
                <div className="about-text-col">
                  <span className="section-mini-label">ABOUT US</span>
                  <h2 className="about-col-heading">Who We Are</h2>
                  <div className="about-gold-underline" />
                  <p className="about-para">{para1}</p>
                </div>
                <div className="about-logo-col">
                  {logoUrl ? (
                    <motion.div
                      className="about-logo-frame"
                      initial={{ opacity: 0, scale: 0.85 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.2, ease }}
                    >
                      <img src={logoUrl} alt="College Logo" />
                    </motion.div>
                  ) : (
                    <div className="about-logo-frame about-logo-placeholder">
                      <span>KIT</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 2: Paragraph 2 full width */}
              {para2 && (
                <div className="about-row-full">
                  <p className="about-para">{para2}</p>
                </div>
              )}
            </motion.section>
          )}

          {/* VISION — Arrow animation left to right */}
          {content.Vision && (
            <section className="vision-section">
              <div className="vision-arrow-row">
                {/* SVG Arrow with path drawing */}
                <svg
                  className="vision-arrow-svg"
                  viewBox="0 0 800 60"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <motion.path
                    d="M0 30 H770"
                    stroke="url(#goldGrad)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease }}
                  />
                  <motion.path
                    d="M750 15 L785 30 L750 45"
                    stroke="url(#goldGrad)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    whileInView={{ pathLength: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 1.0, ease }}
                  />
                  <defs>
                    <linearGradient id="goldGrad" x1="0" y1="0" x2="800" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#F59E0B" stopOpacity="1" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              <div className="vision-layout">
                <motion.div
                  className="vision-left"
                  initial={{ opacity: 0, x: -40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.2, ease }}
                >
                  <span className="section-mini-label">OUR VISION</span>
                  <h2 className="vision-heading">Vision @ KIT</h2>
                </motion.div>

                <motion.div
                  className="vision-right"
                  initial={{ opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.25, ease }}
                >
                  <div className="vision-quote-mark">&ldquo;</div>
                  <p className="vision-text">{extractText(content.Vision)}</p>
                </motion.div>
              </div>
            </section>
          )}

          {/* MISSION — Roadmap style */}
          {content.Mission && content.Mission.length > 0 && (
            <section className="mission-section">
              <motion.div
                className="mission-header"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease }}
              >
                <span className="section-mini-label">OUR MISSION</span>
                <h2 className="mission-heading">Mission @ KIT</h2>
              </motion.div>

              <div className="mission-roadmap">
                {/* Image at top */}
                <motion.div
                  className="mission-top-image"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease }}
                >
                  {content.VisionImg ? (
                    <img
                      src={`${config.BASE_URL}${content.VisionImg.url}`}
                      alt={content.VisionImg.name || "Mission"}
                    />
                  ) : (
                    <div className="mission-img-placeholder">
                      <span>Mission</span>
                    </div>
                  )}
                </motion.div>

                {/* Vertical connecting line */}
                <div className="mission-connector">
                  <div className="mission-line-v" />
                </div>

                {/* Center hub + 4 cards */}
                <div className="mission-hub-area">
                  {/* Horizontal line */}
                  <div className="mission-line-h" />

                  {/* Center badge */}
                  <div className="mission-center-badge">
                    <span>KIT</span>
                  </div>

                  {/* Mission 1 — Top */}
                  <motion.div
                    className="mission-card mission-pos-top"
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.1, ease }}
                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                  >
                    
                    <p>{content.Mission[0]?.children?.[0]?.text}</p>
                  </motion.div>

                  {/* Mission 2 — Left */}
                  <motion.div
                    className="mission-card mission-pos-left"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2, ease }}
                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                  >
                    
                    <p>{content.Mission[1]?.children?.[0]?.text}</p>
                  </motion.div>

                  {/* Mission 3 — Right */}
                  <motion.div
                    className="mission-card mission-pos-right"
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.3, ease }}
                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                  >
                   
                    <p>{content.Mission[2]?.children?.[0]?.text}</p>
                  </motion.div>

                  {/* Mission 4 — Bottom */}
                  {content.Mission[3] && (
                    <motion.div
                      className="mission-card mission-pos-bottom"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.4, ease }}
                      whileHover={{ y: -8, transition: { duration: 0.3 } }}
                    >
                      
                      <p>{content.Mission[3]?.children?.[0]?.text}</p>
                    </motion.div>
                  )}
                </div>
              </div>
            </section>
          )}

        </div>
      </section>

      
    </div>
  );
}

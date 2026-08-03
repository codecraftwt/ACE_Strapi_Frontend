import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../../config";
import { getMediaUrl } from "../../../utils/media.js";
import "./DirectorPage.css";

function extractText(blocks = []) {
  return blocks
    ?.map(block => block.children?.map(child => child.text).join(""))
    .join("\n");
}

export default function DirectorPage() {
  const [director, setDirector] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/about?populate[directorMessage][populate]=*`
        );
        setDirector(data.data?.directorMessage || null);
      } catch (err) {
        console.error("Director fetch error:", err);
      }
    }
    fetchData();
  }, []);

  if (!director) return null;

  const ease = [0.22, 1, 0.36, 1];
  const fullText = extractText(director.message);
  const paragraphs = fullText.split("\n").filter(Boolean);
  const sanskrit = paragraphs.pop();
  const topParas = paragraphs.slice(0, 2);
  const bottomParas = paragraphs.slice(2);

  return (
    <section className="dm">

      {/* ─── Hero Header ─── */}
      <div className="dm-hero">
        <motion.span
          className="dm-hero-label"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease }}
        >
          Director&rsquo;s Message
        </motion.span>

        <motion.div
          className="dm-hero-line"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
        />

        <motion.p
          className="dm-hero-tagline"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          Leadership &nbsp;&bull;&nbsp; Vision &nbsp;&bull;&nbsp; Excellence
        </motion.p>
      </div>

      {/* ─── Main Editorial Layout ─── */}
      <div className="dm-editorial">

        {/* Top Row — Photo + First 2 Paragraphs */}
        <div className="dm-top-row">

          {/* Left — Director Profile */}
          <motion.aside
            className="dm-profile"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, ease }}
          >
            <div className="dm-portrait">
              <div className="dm-portrait-inner">
                {director.photo?.url ? (
                  <img
                    src={getMediaUrl(director.photo)}
                    alt={director.photo.alternativeText || director.personName}
                    loading="lazy"
                  />
                ) : (
                  <div className="dm-portrait-fallback">
                    {director.personName?.split(" ").map(w => w[0]).join("").slice(0, 2)}
                  </div>
                )}
              </div>
            </div>

            <div className="dm-profile-info">
              <h3 className="dm-profile-name">{director.personName}</h3>
              <div className="dm-profile-divider" />
              <span className="dm-profile-role">{director.designation}</span>
            </div>
          </motion.aside>

          {/* Right — Top Paragraphs */}
          <motion.article
            className="dm-article-top"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
          >
            <div className="dm-article-inner">
              <span className="dm-article-quote-mark">&ldquo;</span>
              {topParas.map((para, i) => (
                <div key={i}>
                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.15 + i * 0.1, ease }}
                  >
                    {para}
                  </motion.p>
                  {i < topParas.length - 1 && <div className="dm-para-divider" />}
                </div>
              ))}
            </div>
          </motion.article>

        </div>

        {/* Bottom Row — Remaining Paragraphs Full Width */}
        {bottomParas.length > 0 && (
          <motion.article
            className="dm-article-bottom"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
          >
            {bottomParas.map((para, i) => (
              <div key={i}>
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 + i * 0.08, ease }}
                >
                  {para}
                </motion.p>
                {i < bottomParas.length - 1 && <div className="dm-para-divider" />}
              </div>
            ))}
          </motion.article>
        )}

        {/* Signature / Sanskrit Quote */}
        {sanskrit && (
          <motion.div
            className="dm-signature"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.3, ease }}
          >
            <div className="dm-signature-line" />
            <p className="dm-signature-text">{sanskrit}</p>
          </motion.div>
        )}

      </div>
    </section>
  );
}

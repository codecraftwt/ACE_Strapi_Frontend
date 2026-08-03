import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { HiArrowRight } from "react-icons/hi2";
import config from "../../config.js";
import { getMediaUrl } from "../../utils/media.js";
import MediaImage from "../common/MediaImage/MediaImage.jsx";
import { AboutSkeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./About.css";
// Extract first paragraph only
function extractFirstParagraph(blocks) {
  if (!blocks) return "";
  const text = blocks
    ?.filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter(
      (c) => c.type === "text" && c.text.trim()
    )
    .map((c) => c.text.trim())
    .join(" ");
  if (!text) return "";
  // Limit homepage content
  const sentences = text.split(".");
  return sentences.length > 2
    ? sentences.slice(0, 2).join(".") + "."
    : text;
}
export default function About() {
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchAbout = async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/homes?populate=*`
        );
        const item = res.data?.[0];
        if (!item)
          return;
        // Random image selection
        let image = null;
        const images = item.herosiderImgs || [];
        if (images.length) {
          const randomIndex = Math.floor(
            Math.random() * images.length
          );
          image = getMediaUrl(images[randomIndex]);
        }
        setAbout({
          title: "About KIT College of Engineering",
          content:
            extractFirstParagraph(item.Introduction),
          image: image
        });
      }
      catch (error) {
        console.log(
          "About API Error:",
          error
        );
      }
      finally {
        setLoading(false);
      }
    };
    fetchAbout();
  }, []);
  if (loading)
    return <AboutSkeleton />;
  if (!about?.content && !about?.image) {
    return (
      <section className="about-section">
        <div className="about-container">
          <SectionHeading
            title="About KIT College of Engineering"
          />
          <ComingSoon />
        </div>
      </section>
    );
  }
  return (
    <section
      className="about-section"
      id="about"
    >
      <div className="about-bg-glow" />
      <div className="about-container">
        <SectionHeading
          title={about.title}
        />
        <div className="about-intro-grid">
          {/* IMAGE */}
          {
            about.image &&
            <motion.div
              className="about-intro-img-col"
              initial={{
                opacity: 0,
                x: -50
              }}
              whileInView={{
                opacity: 1,
                x: 0
              }}
              viewport={{
                once: true
              }}
              transition={{
                duration: .7
              }}
            >
              <div className="about-intro-img-box">
                <MediaImage
                  media={about.image}
                  alt="KIT College"
                />
              </div>
            </motion.div>
          }
          {/* CONTENT */}
          <motion.div
            className="about-intro-content"
            initial={{
              opacity: 0,
              x: 50
            }}
            whileInView={{
              opacity: 1,
              x: 0
            }}
            viewport={{
              once: true
            }}
            transition={{
              duration: .7
            }}
          >
            <span className="about-intro-tag">
              Welcome to KITCoEK
            </span>
            <p className="about-intro-text">
              {about.content}
            </p>
            <div className="about-intro-actions">
              <Link
                to="/about"
                className="about-btn"
                onClick={() => {
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                  });
                }}
              >
                Explore More
                <HiArrowRight />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
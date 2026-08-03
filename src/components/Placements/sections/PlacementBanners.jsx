import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlinePlay,
  HiOutlinePause,
  HiOutlineAcademicCap,
} from "react-icons/hi2";
import { EASE, sectionFade, bannerSlide } from "./placementUtils";
import MagneticButton from "./MagneticButton";
import MediaImage from "../../common/MediaImage/MediaImage.jsx";

export default function PlacementBanners({ banners }) {
  const [bannerIndex, setBannerIndex] = useState(0);
  const [bannerDir, setBannerDir] = useState(1);
  const [bannerPaused, setBannerPaused] = useState(false);

  useEffect(() => {
    if (!banners.length || banners.length < 2 || bannerPaused) return;
    const maxIndex = Math.max(0, banners.length - 1);
    const timer = setInterval(() => {
      setBannerIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(timer);
  }, [banners, bannerPaused]);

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
          <HiOutlineAcademicCap />
        </motion.div>
        <div>
          <h2 className="plc-section-title">Placement Highlights</h2>
          <p className="plc-section-sub">Moments of success and celebration</p>
        </div>
      </div>

      <div
        className="plc-banner-carousel"
        onMouseEnter={() => setBannerPaused(true)}
        onMouseLeave={() => setBannerPaused(false)}
      >
        <MagneticButton
          className="plc-banner-arrow"
          onClick={() => { setBannerDir(-1); setBannerIndex((p) => (p > 0 ? p - 1 : banners.length - 2)); }}
          disabled={banners.length < 3}
        >
          <HiOutlineChevronLeft />
        </MagneticButton>

        <div className="plc-banner-viewport">
          {banners.length === 0 ? (
            <div className="plc-banner-empty">Banner images not available</div>
          ) : (
          <AnimatePresence mode="wait" custom={bannerDir}>
            <motion.div
              key={bannerIndex}
              custom={bannerDir}
              variants={bannerSlide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ x: { type: "spring", stiffness: 250, damping: 28 }, opacity: { duration: 0.25 }, scale: { duration: 0.3 } }}
              className="plc-banner-pair"
            >
              <div className="plc-banner-item">
                <MediaImage url={banners[bannerIndex]?.url} alt={banners[bannerIndex]?.alt} className="plc-banner-img" />
                <div className="plc-banner-overlay" />
              </div>
              {banners.length > 1 && banners[(bannerIndex + 1) % banners.length] && (
                <div className="plc-banner-item">
                  <MediaImage url={banners[(bannerIndex + 1) % banners.length]?.url} alt={banners[(bannerIndex + 1) % banners.length]?.alt} className="plc-banner-img" />
                  <div className="plc-banner-overlay" />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          )}
        </div>

        <MagneticButton
          className="plc-banner-arrow"
          onClick={() => { setBannerDir(1); setBannerIndex((p) => (p < banners.length - 2 ? p + 1 : 0)); }}
          disabled={banners.length < 3}
        >
          <HiOutlineChevronRight />
        </MagneticButton>
      </div>

      {banners.length > 2 && (
        <div className="plc-banner-controls">
          <div className="plc-banner-bottom-controls">
            <div className="plc-banner-dots">
              {banners.slice(0, Math.max(1, banners.length - 1)).map((_, i) => (
                <button
                  key={i}
                  className={`plc-banner-dot${i === bannerIndex ? " is-active" : ""}`}
                  onClick={() => { setBannerDir(i > bannerIndex ? 1 : -1); setBannerIndex(i); }}
                />
              ))}
            </div>
            <div className="plc-banner-actions">
              <MagneticButton className="plc-banner-toggle" onClick={() => setBannerPaused((p) => !p)}>
                {bannerPaused ? <HiOutlinePlay /> : <HiOutlinePause />}
              </MagneticButton>
              <span className="plc-banner-counter">
                {bannerIndex + 1}–{Math.min(bannerIndex + 2, banners.length)} / {banners.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

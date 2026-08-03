import { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import config from "../../config.js";
import { getMediaUrl } from "../../utils/media.js";
import { HeroSkeleton } from "../Loader/Loader";
import "./Hero.css";

const KEN_BURNS_VARIANTS = [
  { scale: [1, 1.04], x: ["0%", "-1.5%"] },
  { scale: [1, 1.04], x: ["0%", "1.5%"] },
  { scale: [1.05, 1], x: ["-1%", "0%"], y: ["0.5%", "0%"] },
  { scale: [1, 1.03], x: ["1%", "-0.5%"], y: ["0%", "-0.8%"] },
  { scale: [1.04, 1], y: ["1%", "0%"] },
  { scale: [1, 1.03], x: ["-0.8%", "0.8%"], y: ["-0.5%", "0.5%"] },
];

const SLIDE_INTERVAL = 5500;
const FADE_DURATION = 1.2;
const KEN_BURNS_DURATION = 8;
const RESUME_DELAY = 8000;

export default function Hero() {
  const [slides, setSlides] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const isPausedRef = useRef(false);
  const resumeTimer = useRef(null);
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const fetchSliders = async () => {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/sliders?populate=*`
        );
        const sliderImages = data.data
          ?.flatMap((item) =>
            item.Imges?.map((img) => ({
              id: img.id,
              url: getMediaUrl(img),
            }))
          )
          .filter(Boolean);
        setSlides(sliderImages || []);
      } catch (error) {
        console.error("Slider Fetch Error:", error);
      }
    };
    fetchSliders();
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      if (!isPausedRef.current) {
        setActiveSlide((prev) => (prev + 1) % slides.length);
      }
    }, SLIDE_INTERVAL);
    return () => clearInterval(timer);
  }, [slides]);

  const pauseAutoPlay = useCallback(() => {
    isPausedRef.current = true;
    forceUpdate((n) => n + 1);
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => {
      isPausedRef.current = false;
      forceUpdate((n) => n + 1);
    }, RESUME_DELAY);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    };
  }, []);

  const handlePrev = () => {
    setActiveSlide(
      (prev) => (prev - 1 + slides.length) % slides.length
    );
    pauseAutoPlay();
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
    pauseAutoPlay();
  };

  const handleDotClick = (index) => {
    setActiveSlide(index);
    pauseAutoPlay();
  };

  if (!slides.length) return <HeroSkeleton />;

  return (
    <section
      className="hero-section"
      onMouseEnter={pauseAutoPlay}
      onMouseLeave={() => {
        if (resumeTimer.current) clearTimeout(resumeTimer.current);
        resumeTimer.current = setTimeout(() => {
          isPausedRef.current = false;
          forceUpdate((n) => n + 1);
        }, RESUME_DELAY);
      }}
    >
      <div className="hero-slides-container">
        <AnimatePresence>
          <motion.div
            key={slides[activeSlide].id}
            className="hero-slide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: FADE_DURATION,
              ease: [0.4, 0, 0.2, 1],
            }}
          >
            <motion.img
              src={slides[activeSlide].url}
              alt=""
              className="hero-image"
              draggable={false}
              animate={
                KEN_BURNS_VARIANTS[
                  activeSlide % KEN_BURNS_VARIANTS.length
                ]
              }
              transition={{
                duration: KEN_BURNS_DURATION,
                ease: [0.25, 0.1, 0.25, 1],
              }}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="hero-overlay" />
      <div className="hero-vignette" />
      <div className="hero-color-grade" />

      {slides.length > 1 && (
        <>
          <button
            className="hero-nav-btn hero-nav-prev"
            onClick={handlePrev}
            aria-label="Previous slide"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <button
            className="hero-nav-btn hero-nav-next"
            onClick={handleNext}
            aria-label="Next slide"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </>
      )}

      {slides.length > 1 && (
        <div className="hero-progress-track">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              className={`hero-progress-segment${activeSlide === index ? " active" : ""}${activeSlide > index ? " completed" : ""}`}
              onClick={() => handleDotClick(index)}
              aria-label={`Go to slide ${index + 1}`}
            >
              <span className="hero-progress-fill" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
                                                                                                                                                   
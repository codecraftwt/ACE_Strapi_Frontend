import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineXMark,
  HiOutlineArrowsPointingOut,
  HiOutlinePhoto
} from "react-icons/hi2";
import config from "../../config.js";
import { getMediaUrl } from "../../utils/media.js";
import { GallerySkeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Gallery.css";
import { Link } from "react-router-dom";



export default function Gallery({
  limit = 4,
  showAll = false,
}) {
  const [images, setImages] = useState(null);

  const [current, setCurrent] = useState(0);

  const [lightbox, setLightbox] = useState(false);

  const galleryImages = images
    ? showAll
      ? images
      : images.slice(0, limit)
    : [];

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/galleries?populate=*`
        );

        const item = res.data?.[0];

        if (!item?.imges?.length) {
          setImages([]);
          return;
        }

        const imgs = item.imges.map((img) => ({
          url: getMediaUrl(img),
          alt: img.alternativeText || "Gallery Image",
        }));

        setImages(imgs);
      } catch {
        setImages([]);
      }
    })();
  }, []);

  useEffect(() => {
    if (!images || showAll) return;

    const timer = setInterval(() => {
      setCurrent((prev) =>
        prev + 1 >= galleryImages.length ? 0 : prev + 1
      );
    }, 4500);

    return () => clearInterval(timer);
  }, [images, current, showAll]);

  if (images === null) return <GallerySkeleton showAll={showAll} />;

  if (!images.length)
    return (
      <ComingSoon message="Gallery images will appear here once added in Strapi." />
    );

  const next = () =>
    setCurrent((prev) =>
      prev + 1 >= galleryImages.length ? 0 : prev + 1
    );

  const prev = () =>
    setCurrent((prev) =>
      prev === 0 ? galleryImages.length - 1 : prev - 1
    );

  return (
    <>
      <section className="gallery-section" id="gallery">

        <div className="gallery-container">

          <SectionHeading
            title="Campus Gallery"
            subtitle="Explore memorable moments from our campus life, events, achievements and celebrations."
          />

          {/* HOME PAGE */}
          {!showAll && (

            <>

              <div className="gallery-slider">

                <button
                  className="gallery-arrow left"
                  onClick={prev}
                >
                  <HiOutlineChevronLeft />
                </button>

                <AnimatePresence mode="wait">

                  <motion.div
                    key={current}
                    className="gallery-slide"
                    initial={{ opacity: 0, scale: .96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: .45 }}
                  >
                    <img
                      src={galleryImages[current].url}
                      alt={galleryImages[current].alt}
                    />

                    <button
                      className="gallery-expand"
                      onClick={() => setLightbox(true)}
                    >
                      <HiOutlineArrowsPointingOut />
                    </button>

                  </motion.div>

                </AnimatePresence>

                <button
                  className="gallery-arrow right"
                  onClick={next}
                >
                  <HiOutlineChevronRight />
                </button>

              </div>

              <div className="gallery-thumb-row">

                {galleryImages.map((img, i) => (

                  <motion.div
                    key={i}
                    whileHover={{ y: -4 }}
                    className={`gallery-thumb ${
                      current === i ? "active" : ""
                    }`}
                    onClick={() => setCurrent(i)}
                  >
                    <img src={img.url} alt="" />
                  </motion.div>

                ))}

              </div>

              {images.length > limit && (

                <div className="gallery-footer">

                  <Link
                    to="/gallery"
                    className="gallery-btn"
                  >
                    View Complete Gallery
                  </Link>

                </div>

              )}

            </>

          )}

          {/* GALLERY PAGE */}
          {showAll && (

            <div className="gallery-grid">

              {galleryImages.map((img, i) => (

                <motion.div
                  key={i}
                  className="gallery-card"
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: .4,
                    delay: i * .05,
                  }}
                  onClick={() => {
                    setCurrent(i);
                    setLightbox(true);
                  }}
                >

                  <img
                    src={img.url}
                    alt={img.alt}
                  />

                  <div className="gallery-card-overlay">

                    <HiOutlineArrowsPointingOut />

                  </div>

                </motion.div>

              ))}

            </div>

          )}

        </div>

      </section>

      {/* LIGHTBOX */}

      {lightbox && (

        <div
          className="gallery-lightbox"
          onClick={() => setLightbox(false)}
        >

          <button
            className="gallery-close"
            onClick={() => setLightbox(false)}
          >
            <HiOutlineXMark />
          </button>

          <button
            className="gallery-light-arrow left"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
          >
            <HiOutlineChevronLeft />
          </button>

          <img
            src={galleryImages[current].url}
            alt=""
            onClick={(e) => e.stopPropagation()}
          />

          <button
            className="gallery-light-arrow right"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
          >
            <HiOutlineChevronRight />
          </button>

          <div className="gallery-counter">
            {current + 1} / {galleryImages.length}
          </div>

        </div>

      )}

    </>
  );
}
import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlinePlay, HiXMark } from "react-icons/hi2";
import config from "../../config.js";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./VideoGallery.css";

function getYoutubeId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

function VideoSkeleton() {
  return (
    <section className="video-section">
      <div className="container">
        <SectionHeading title="Videos" subtitle="Campus life &amp; events" />
        <div className="video-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="video-skel" />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function VideoGallery() {
  const [videos, setVideos] = useState(null);
  const [active, setActive] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/videos?populate=*`
        );
        if (res.data?.length) {
          setVideos(
            res.data
              .map((item) => {
                const id = getYoutubeId(item.Link);
                return id ? { id: item.id, videoId: id, link: item.Link } : null;
              })
              .filter(Boolean)
          );
        } else {
          setVideos([]);
        }
      } catch {
        setVideos([]);
      }
    })();
  }, []);

  if (videos === null) return <VideoSkeleton />;
  if (!videos.length)
    return (
      <section className="video-section">
        <div className="container">
          <SectionHeading title="Videos" subtitle="Campus life &amp; events" />
          <ComingSoon message="No videos available yet." />
        </div>
      </section>
    );

  return (
    <section className="video-section">
      <div className="container">
        <SectionHeading title="Videos" subtitle="Campus life &amp; events" />

        <div className="video-grid">
          {videos.map((v, i) => (
            <motion.div
              key={v.id}
              className="video-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setActive(v)}
            >
              <div className="video-thumb-wrap">
                <img
                  src={`https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`}
                  alt=""
                  className="video-thumb"
                  loading="lazy"
                />
                <div className="video-play-overlay">
                  <HiOutlinePlay />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            className="video-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <motion.div
              className="video-modal-content"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="video-modal-close" onClick={() => setActive(null)}>
                <HiXMark />
              </button>
              <div className="video-modal-embed">
                <iframe
                  src={`https://www.youtube.com/embed/${active.videoId}?autoplay=1&rel=0`}
                  title="YouTube video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

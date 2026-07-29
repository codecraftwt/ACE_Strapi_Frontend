import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineCalendarDays, HiOutlineXMark, HiOutlineNewspaper, HiOutlineMegaphone } from "react-icons/hi2";
import config from "../../config";
import SectionHeading from "../SectionHeading/SectionHeading";
import "./NewsEvents.css";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function NewsEvents() {
  const [data, setData] = useState(null);
  const [modalItem, setModalItem] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(
          `${config.BASE_URL}/api/news-event?populate[events][populate]=*&populate[news][populate]=*`
        );
        setData(res.data.data);
      } catch {
        setData({ events: [], news: [] });
      }
    })();
  }, []);

  const openModal = useCallback((item) => setModalItem(item), []);
  const closeModal = useCallback(() => setModalItem(null), []);

  const imageUrl = (item) => {
    if (!item?.image?.url) return null;
    return item.image.url.startsWith("http") ? item.image.url : `${config.BASE_URL}${item.image.url}`;
  };

  if (!data) {
    return (
      <section className="newsevents-section" id="news-events">
        <div className="container">
          <SectionHeading title="News & Events" subtitle="Stay updated with the latest happenings at KIT" />
          <div className="newsevents-skeleton">
            <div className="newsevents-skel-track" />
            <div className="newsevents-skel-track" />
          </div>
        </div>
      </section>
    );
  }

  const hasNews = data.news?.length > 0;
  const hasEvents = data.events?.length > 0;

  if (!hasNews && !hasEvents) {
    return (
      <section className="newsevents-section" id="news-events">
        <div className="container">
          <SectionHeading title="News & Events" subtitle="Stay updated with the latest happenings at KIT" />
          <div className="newsevents-empty">
            <HiOutlineNewspaper />
            <p>No news or events available at this time.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="newsevents-section" id="news-events">
      <div className="container">
        <SectionHeading title="News & Events" subtitle="Stay updated with the latest happenings at KIT" />

        {hasEvents && (
          <div className="newsevents-row">
            <div className="newsevents-row-header">
              <HiOutlineMegaphone />
              <span>Upcoming Events</span>
            </div>
            <div className="newsevents-scroll newsevents-scroll--events">
              <div className="newsevents-track newsevents-track--events">
                {[...data.events, ...data.events, ...data.events].map((item, i) => (
                  <div
                    key={`evt-${item.id}-${i}`}
                    className="newsevents-card"
                    onClick={() => openModal(item)}
                  >
                    <div className="newsevents-card-img">
                      {imageUrl(item) ? (
                        <img src={imageUrl(item)} alt={item.title} loading="lazy" />
                      ) : (
                        <div className="newsevents-card-img-placeholder">
                          <HiOutlineMegaphone />
                        </div>
                      )}
                    </div>
                    <div className="newsevents-card-body">
                      <span className="newsevents-card-date">
                        <HiOutlineCalendarDays />
                        {formatDate(item.date)}
                      </span>
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                      <span className="newsevents-readmore"><span>Read More</span></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {hasNews && (
          <div className="newsevents-row">
            <div className="newsevents-row-header">
              <HiOutlineNewspaper />
              <span>Latest News</span>
            </div>
            <div className="newsevents-scroll newsevents-scroll--news">
              <div className="newsevents-track newsevents-track--news">
                {[...data.news, ...data.news, ...data.news].map((item, i) => (
                  <div
                    key={`news-${item.id}-${i}`}
                    className="newsevents-card"
                    onClick={() => openModal(item)}
                  >
                    <div className="newsevents-card-img">
                      {imageUrl(item) ? (
                        <img src={imageUrl(item)} alt={item.title} loading="lazy" />
                      ) : (
                        <div className="newsevents-card-img-placeholder">
                          <HiOutlineNewspaper />
                        </div>
                      )}
                    </div>
                    <div className="newsevents-card-body">
                      <span className="newsevents-card-date">
                        <HiOutlineCalendarDays />
                        {formatDate(item.date)}
                      </span>
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                      <span className="newsevents-readmore"><span>Read More</span></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {modalItem && (
          <motion.div
            className="newsevents-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeModal}
          >
            <motion.div
              className="newsevents-modal"
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="newsevents-modal-close" onClick={closeModal} aria-label="Close">
                <HiOutlineXMark />
              </button>
              <div className="newsevents-modal-body">
                <span className="newsevents-modal-date">
                  <HiOutlineCalendarDays />
                  {formatDate(modalItem.date)}
                </span>
                <h3>{modalItem.title}</h3>
                <p>{modalItem.description}</p>
              </div>
              {imageUrl(modalItem) && (
                <div className="newsevents-modal-img">
                  <img src={imageUrl(modalItem)} alt={modalItem.title} />
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

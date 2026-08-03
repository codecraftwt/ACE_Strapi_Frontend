import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { HiOutlineXMark } from "react-icons/hi2";
import config from "../../config";
import { getMediaUrl } from "../../utils/media.js";
import "./BannerPopup.css";

let hasShownInSession = false;

export default function BannerPopup() {
  const [banner, setBanner] = useState(null);
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;

    if (location.pathname !== "/" || hasShownInSession) {
      setVisible(false);
      setBanner(null);
      return;
    }

    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/banners?populate=*`
        );
        const item = res.data?.[0];
        const url = getMediaUrl(item?.Image);
        if (url && !cancelledRef.current) {
          const img = new Image();
          img.onload = () => {
            if (!cancelledRef.current) {
              hasShownInSession = true;
              setBanner({ image: url });
              setVisible(true);
            }
          };
          img.src = url;
        }
      } catch (_) {}
    })();

    return () => {
      cancelledRef.current = true;
    };
  }, [location.pathname]);

  const handleClose = () => setVisible(false);
  const handleEnquiry = () => {
    setVisible(false);
    navigate("/contact");
  };

  return (
    <AnimatePresence>
      {visible && banner?.image && (
        <motion.div
          key="overlay"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,0.55)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={handleClose}
        >
          <motion.div
            key="modal"
            style={{ position: "relative", display: "inline-block" }}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={banner.image}
              alt="Advertisement"
              style={{
                display: "block",
                maxWidth: "82vw",
                maxHeight: "85vh",
                borderRadius: 16,
                objectFit: "contain",
                boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              }}
            />

            <button
              className="close-btn"
              onClick={handleClose}
              title="Close"
            >
              <HiOutlineXMark style={{ width: 22, height: 22 }} />
            </button>

            <button className="enquiry-btn" onClick={handleEnquiry}>
              Admission Enquiry
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

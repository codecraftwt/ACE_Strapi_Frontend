import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import config from "../../../config";
import "./IQAC.css";

import IQACHero from "./IQACHero";
import IQACIntroduction from "./IQACIntroduction";
import IQACResourceCards from "./IQACResourceCards";
import BestPractices from "./BestPractices";
import AQARRecords from "./AQARRecords";
import NAACRecords from "./NAACRecords";

const ease = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 28, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.65, ease },
  },
};

export default function IQAC() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/about?populate[iqac][populate][iqacLinks][populate][IQAC_file][populate]=true&populate[iqac][populate][naacRecords][populate]=true&populate[iqac][populate][iqacCommitteeMembers]=true`
        );
        setData(res.data?.iqac || null);
      } catch (err) {
        console.error("IQAC fetch error:", err);
        setError("Failed to load IQAC data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const iqacLinks = data?.iqacLinks || [];

  const bestPracticesItem = iqacLinks.find(
    (l) => l.title?.toLowerCase().includes("best practice")
  );
  const bestPracticeFiles = bestPracticesItem?.IQAC_file || [];

  const aqarItem = iqacLinks.find(
    (l) => l.title?.toLowerCase().includes("aqar")
  );
  const aqarFiles = aqarItem?.IQAC_file || [];

  const minutesItem = iqacLinks.find(
    (l) => l.title?.toLowerCase().includes("minute")
  );
  const minutesHref = minutesItem?.href
    ? minutesItem.href.startsWith("http")
      ? minutesItem.href
      : `${config.BASE_URL}/${minutesItem.href}`
    : null;

  const naacRecords = data?.naacRecords || [];

  return (
    <section className="iq">
      <div className="iq-glow iq-glow-a" />
      <div className="iq-glow iq-glow-b" />

      <IQACHero />

      {loading && (
        <div className="iq-status">
          <div className="iq-spinner" />
        </div>
      )}

      {error && <p className="iq-status iq-err">{error}</p>}

      {!loading && !error && data && (
        <div className="iq-content">
          {/* 1. About IQAC — Book Opening Experience */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
          >
            <IQACIntroduction
              introText={data.introductionText}
              ssrHref={data.ssrDocumentHref}
            />
          </motion.div>

          {/* 2. IQAC Committee Members — Full Width Navigation Card */}
          <motion.div
            className="iq-committee-card-wrapper"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            <motion.button
              className="iq-committee-card"
              onClick={() => navigate("/iqac-committee")}
              whileHover={{ y: -4, transition: { duration: 0.3, ease } }}
              whileTap={{ scale: 0.99 }}
            >
              <div className="iq-committee-card-accent" />
              <div className="iq-committee-card-body">
                <div className="iq-committee-card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 00-3-3.87" />
                    <path d="M16 3.13a4 4 0 010 7.75" />
                  </svg>
                </div>
                <div className="iq-committee-card-text">
                  <h3 className="iq-committee-card-title">IQAC Committee Members</h3>
                  <p className="iq-committee-card-desc">
                    Meet the dedicated faculty members and administrators responsible for maintaining and enhancing institutional quality standards.
                  </p>
                </div>
              </div>
              <span className="iq-committee-card-arrow">
                View Members
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </span>
            </motion.button>
          </motion.div>

          {/* 3. IQAC Resources */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
          >
            <IQACResourceCards
              onBestPractices={() => setModal("best-practices")}
              onAQAR={() => setModal("aqar")}
              minutesHref={minutesHref}
              expanded={modal}
            />
          </motion.div>

          {/* 4. NAAC Records — Formal Document Portal */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
          >
            <NAACRecords records={naacRecords} />
          </motion.div>
        </div>
      )}

      <BestPractices
        files={bestPracticeFiles}
        isOpen={modal === "best-practices"}
        onClose={() => setModal(null)}
      />

      <AQARRecords
        files={aqarFiles}
        isOpen={modal === "aqar"}
        onClose={() => setModal(null)}
      />
    </section>
  );
}

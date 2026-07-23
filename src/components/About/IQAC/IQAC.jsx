import { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../config";
import "./IQAC.css";

import IQACHero from "./IQACHero";
import IQACIntroduction from "./IQACIntroduction";
import IQACResourceCards from "./IQACResourceCards";
import BestPractices from "./BestPractices";
import AQARRecords from "./AQARRecords";
import NAACRecords from "./NAACRecords";

export default function IQAC() {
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
          {/* IQAC Main: Intro + Resources */}
          <div className="iq-two-col">
            <IQACIntroduction
              introText={data.introductionText}
              ssrHref={data.ssrDocumentHref}
            />

            <IQACResourceCards
              onBestPractices={() => setModal("best-practices")}
              onAQAR={() => setModal("aqar")}
              minutesHref={minutesHref}
              expanded={modal}
            />
          </div>

          {/* NAAC Records — Separate Section */}
          <NAACRecords records={naacRecords} />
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

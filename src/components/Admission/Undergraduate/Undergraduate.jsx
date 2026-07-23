import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import config from "../../../config";
import AdmissionLanding from "./AdmissionLanding";
import AdmissionDetail from "./AdmissionDetail";
import "./Undergraduate.css";

export default function Undergraduate() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [view, setView] = useState("landing");
  const [selectedYear, setSelectedYear] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${config.BASE_URL}/api/admission?` +
            `populate[undergraduate][populate][academicYears][populate][tabs][populate][documents][populate]=*&` +
            `populate[instituteCode][populate]=*&` +
            `populate[contactInfo][populate][contacts][populate]=*`
        );
        const json = await res.json();
        setData(json.data);
      } catch (e) {
        console.error("Admission fetch error:", e);
        setError("Failed to load admission data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const goToDetail = (yearData) => {
    setSelectedYear(yearData);
    setActiveTab(0);
    setView("detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToLanding = () => {
    setView("landing");
    setSelectedYear(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="ug-loading">
        <div className="ug-loading-spinner" />
        <p>Loading admission information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ug-loading">
        <p className="ug-error">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="ug">
      <AnimatePresence mode="wait">
        {view === "landing" && (
          <AdmissionLanding
            key="landing"
            academicYears={data.undergraduate?.academicYears || []}
            instituteCode={data.instituteCode}
            contactInfo={data.contactInfo}
            onExplore={goToDetail}
          />
        )}
        {view === "detail" && selectedYear && (
          <AdmissionDetail
            key={`detail-${selectedYear.year}`}
            yearData={selectedYear}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onBack={goToLanding}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

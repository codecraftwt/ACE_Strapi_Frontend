import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import config from "../../../config";
import PostgraduateLanding from "./PostgraduateLanding";
import PostgraduateDetail from "./PostgraduateDetail";
import "./Postgraduate.css";

export default function Postgraduate() {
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
            `populate[postGraduate][populate][academicYears][populate][tabs][populate][documents][populate]=*&` +
            `populate[instituteCode][populate]=*`
        );
        const json = await res.json();
        setData(json.data);
      } catch (e) {
        console.error("Postgraduate fetch error:", e);
        setError("Failed to load postgraduate data.");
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
      <div className="pg-loading">
        <div className="pg-loading-spinner" />
        <p>Loading postgraduate information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pg-loading">
        <p className="pg-error">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const pgData = data.postGraduate || {};

  return (
    <div className="pg">
      <AnimatePresence mode="wait">
        {view === "landing" && (
          <PostgraduateLanding
            key="landing"
            academicYears={pgData.academicYears || []}
            instituteCode={data.instituteCode}
            onExplore={goToDetail}
          />
        )}
        {view === "detail" && selectedYear && (
          <PostgraduateDetail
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

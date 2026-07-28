import { useState, useEffect, lazy, Suspense } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../config";
import { extractText } from "./sections/placementUtils";
import "./PlacementPage.css";

/* ─── lazy-loaded sections ─── */
const PlacementHero = lazy(() => import("./sections/PlacementHero"));
const PlacementTPO = lazy(() => import("./sections/PlacementTPO"));
const PlacementStats = lazy(() => import("./sections/PlacementStats"));
const PlacementBanners = lazy(() => import("./sections/PlacementBanners"));
const PlacementLogos = lazy(() => import("./sections/PlacementLogos"));
const PlacementBranchTable = lazy(() => import("./sections/PlacementBranchTable"));
const PlacementFaculty = lazy(() => import("./sections/PlacementFaculty"));

/* ─── section skeleton ─── */
function SectionSkeleton() {
  return (
    <div className="plc-section-skeleton">
      <div className="plc-skeleton-bar" />
      <div className="plc-skeleton-block" />
    </div>
  );
}

/* ─── main ─── */
export default function PlacementPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/placement-web-data?populate[yearlyplacementdata][populate]=*&populate[Banners][populate]=true&populate[comapniesLogos][populate]=true&populate[TPOPhoto][populate]=true&populate[branchWisePlacement][populate]=*&populate[PlacementFaculty][populate]=*`
        );
        if (res.data) {
          const d = res.data;
          setData({
            tpoName: d.TPOName || "",
            designation: d.designation || "",
            tpoEmail: d.TPOMail || "",
            mobile: d.Mobile || "",
            message: extractText(d.Message),
            tpoPhoto: d.TPOPhoto ? `${config.BASE_URL}${d.TPOPhoto.url}` : null,
            yearlyData: (d.yearlyplacementdata || []).map((y) => ({
              id: y.id,
              year: y.Year || "",
              totalOffers: y.totJobOffers || "0",
              companies: y.NumberOfCompanies || "0",
              avgPackage: y.AvgPackage || "0",
              highestPackage: y.HeightestPayPackage || "0",
            })),
            banners: (d.Banners || []).map((b) => ({
              url: `${config.BASE_URL}${b.url}`,
              alt: b.alternativeText || b.name || "",
            })),
            companyLogos: (d.comapniesLogos || []).map((c) => ({
              url: `${config.BASE_URL}${c.url}`,
              alt: c.alternativeText || c.name || "",
            })),
            branchWise: (d.branchWisePlacement || []).map((b) => ({
              id: b.id,
              branch: b.branch || "",
              y2324: b.year_2023_24 || "-",
              y2425: b.year_2024_25 || "-",
              y2526: b.year_2025_26 || "-",
            })),
            faculty: (d.PlacementFaculty || []).map((f) => ({
              id: f.id,
              name: f.facultyName || "",
              designation: f.desiganation || "",
              photo: f.photo
                ? `${config.BASE_URL}${f.photo.formats?.small?.url || f.photo.url}`
                : null,
            })),
          });
        }
      } catch (e) {
        console.error("Placement fetch error:", e);
        setError("Failed to load placement data");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="plc-loading">
        <motion.div
          className="plc-loading-spinner"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <p>Loading placement data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="plc-loading">
        <p className="plc-error">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="plc">
      <Suspense fallback={<SectionSkeleton />}>
        <PlacementHero />
      </Suspense>

      <section className="plc-body">
        <div className="plc-body-mesh-bg" />
        <div className="plc-body-noise" />
        <div className="plc-body-decor-line plc-body-decor-line--1" />
        <div className="plc-body-decor-line plc-body-decor-line--2" />

        <div className="plc-container">
          <Suspense fallback={<SectionSkeleton />}>
            <PlacementTPO data={data} />
          </Suspense>

          <Suspense fallback={<SectionSkeleton />}>
            <PlacementStats yearlyData={data.yearlyData} />
          </Suspense>

          <Suspense fallback={<SectionSkeleton />}>
            <PlacementBanners banners={data.banners} />
          </Suspense>

          <Suspense fallback={<SectionSkeleton />}>
            <PlacementLogos companyLogos={data.companyLogos} />
          </Suspense>

          <Suspense fallback={<SectionSkeleton />}>
            <PlacementBranchTable branchWise={data.branchWise} />
          </Suspense>

          <Suspense fallback={<SectionSkeleton />}>
            <PlacementFaculty faculty={data.faculty} />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

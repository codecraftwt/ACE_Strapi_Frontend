import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  HiOutlineCalendarDays,
  HiOutlineMagnifyingGlass,
  HiOutlineExclamationCircle,
} from "react-icons/hi2";
import config from "../../../config";
import { getMediaUrl } from "../../../utils/media.js";
import "./TimeTable.css";

const SEMESTER_OPTIONS = [
  "Semester 1", "Semester 2", "Semester 3", "Semester 4",
  "Semester 5", "Semester 6", "Semester 7", "Semester 8",
];

export default function TimeTable({ student }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterSem, setFilterSem] = useState("all");
  const [previewImg, setPreviewImg] = useState(null);

  const deptDocId = student?.department?.documentId;

  useEffect(() => {
    if (!deptDocId) return;
    setLoading(true);
    setError(null);

    axios
      .get(
        `${config.BASE_URL}/api/time-tables` +
          `?populate[department]=true` +
          `&populate[img]=true` +
          `&filters[department][documentId][$eq]=${deptDocId}`
      )
      .then((res) => setItems(res?.data?.data || []))
      .catch(() => setError("Failed to load timetable. Please try again."))
      .finally(() => setLoading(false));
  }, [deptDocId]);

  const uniqueSemesters = useMemo(() => {
    const all = [...new Set(items.map((i) => i.Semister).filter(Boolean))].sort(
      (a, b) => {
        const na = parseInt(a.replace(/\D/g, ""), 10);
        const nb = parseInt(b.replace(/\D/g, ""), 10);
        return na - nb;
      }
    );
    const studentSem = student?.Semester;
    if (studentSem) {
      return all.filter((s) => s === studentSem);
    }
    return all;
  }, [items, student?.Semester]);

  useEffect(() => {
    if (uniqueSemesters.length > 0 && filterSem === "all") {
      setFilterSem(uniqueSemesters[0]);
    }
  }, [uniqueSemesters, filterSem]);

  const filtered = useMemo(() => {
    if (filterSem === "all") return items;
    return items.filter((i) => i.Semister === filterSem);
  }, [items, filterSem]);

  if (loading) {
    return (
      <div className="tt-page">
        <div className="sy-skeleton-header" />
        <div className="sy-skeleton-tabs" />
        <div className="sy-skeleton-table" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="tt-page">
        <div className="sy-state-card sy-state-card--error">
          <div className="sy-state-icon sy-state-icon--error">!</div>
          <h3>Unable to Load Timetable</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="tt-page">
        <div className="sy-state-card sy-state-card--empty">
          <div className="sy-state-icon sy-state-icon--empty">
            <HiOutlineCalendarDays />
          </div>
          <h3>No Timetable Available</h3>
          <p>
            The timetable for your department has not been published yet.
            Please contact the academic office for more information.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="tt-page">
      {/* Header */}
      <div className="tt-header">
        <div className="tt-header-left">
          <div className="tt-header-icon">
            <HiOutlineCalendarDays />
          </div>
          <div>
            <h2 className="tt-header-title">Time Table</h2>
            <p className="tt-header-sub">
              {student?.course?.courseName || "Course"} &mdash;{" "}
              {student?.department?.deptName || "Department"}
              {filterSem !== "all" && ` — ${filterSem}`}
            </p>
          </div>
        </div>
      </div>

      {/* Semester Tabs */}
      {uniqueSemesters.length > 1 && (
        <div className="tt-sem-tabs-wrap">
          <div className="tt-sem-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={filterSem === "all"}
              className={`tt-sem-tab ${filterSem === "all" ? "tt-sem-tab--active" : ""}`}
              onClick={() => setFilterSem("all")}
            >
              All Semesters
            </button>
            {uniqueSemesters.map((s) => (
              <button
                key={s}
                role="tab"
                aria-selected={filterSem === s}
                className={`tt-sem-tab ${filterSem === s ? "tt-sem-tab--active" : ""}`}
                onClick={() => setFilterSem(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Timetable Cards */}
      {filtered.length === 0 ? (
        <div className="tt-empty">
          <HiOutlineMagnifyingGlass />
          <p>No timetable found for the selected semester.</p>
        </div>
      ) : (
        <div className="tt-grid">
          {filtered.map((item) => {
            const img = item.img;
            const hasImg = img?.url;
            return (
              <div className="tt-card" key={item.documentId || item.id}>
                <div className="tt-card-header">
                  <h3 className="tt-card-title">{item.title || "Timetable"}</h3>
                  {item.Semister && (
                    <span className="tt-card-sem">{item.Semister}</span>
                  )}
                </div>
                {hasImg ? (
                  <div
                    className="tt-card-img-wrap"
                    onClick={() =>
                      setPreviewImg({
                        src: getMediaUrl(img),
                        alt: img.alternativeText || item.title,
                        title: item.title,
                      })
                    }
                  >
                    <img
                      src={getMediaUrl(img)}
                      alt={img.alternativeText || item.title || "Timetable"}
                      className="tt-card-img"
                      loading="lazy"
                    />
                    <div className="tt-card-zoom">
                      <HiOutlineMagnifyingGlass />
                      Click to enlarge
                    </div>
                  </div>
                ) : (
                  <div className="tt-card-no-img">
                    <HiOutlineExclamationCircle />
                    <span>No image uploaded</span>
                  </div>
                )}
                {img?.caption && (
                  <p className="tt-card-caption">{img.caption}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Preview */}
      {previewImg && (
        <div className="tt-lightbox" onClick={() => setPreviewImg(null)}>
          <div className="tt-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              className="tt-lightbox-close"
              onClick={() => setPreviewImg(null)}
            >
              &times;
            </button>
            <img
              src={previewImg.src}
              alt={previewImg.alt}
              className="tt-lightbox-img"
            />
            {previewImg.title && (
              <p className="tt-lightbox-caption">{previewImg.title}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

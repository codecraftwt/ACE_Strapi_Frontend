import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineAdjustmentsHorizontal,
  HiOutlineXMark,
  HiOutlineCalendarDays,
  HiOutlineUserGroup,
  HiOutlineBuildingLibrary,
} from "react-icons/hi2";
import config from "../../config.js";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Cutoffs.css";

export default function Cutoffs() {
  const [data, setData] = useState(null);
  const [filterYear, setFilterYear] = useState("all");
  const [filterCast, setFilterCast] = useState("all");
  const [filterDept, setFilterDept] = useState("all");

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/cutoffs?populate=*`
        );
        if (res.data?.length) {
          setData(
            res.data.map((item) => ({
              id: item.id,
              year: item.Year || "",
              cast: item.Cast || "",
              department: item.department?.deptName || "",
              r1: item.Round_1 ?? null,
              r2: item.Round_2 ?? null,
              r3: item.Round_3 ?? null,
            }))
          );
        } else {
          setData([]);
        }
      } catch {
        setData([]);
      }
    })();
  }, []);

  const years = useMemo(
    () =>
      data
        ? [...new Set(data.map((d) => d.year).filter(Boolean))].sort()
        : [],
    [data]
  );

  const casts = useMemo(
    () =>
      data ? [...new Set(data.map((d) => d.cast).filter(Boolean))] : [],
    [data]
  );

  const departments = useMemo(
    () =>
      data
        ? [...new Set(data.map((d) => d.department).filter(Boolean))]
        : [],
    [data]
  );

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter(
      (d) =>
        (filterYear === "all" || d.year === filterYear) &&
        (filterCast === "all" || d.cast === filterCast) &&
        (filterDept === "all" || d.department === filterDept)
    );
  }, [data, filterYear, filterCast, filterDept]);

  const clearAll =
    filterYear !== "all" || filterCast !== "all" || filterDept !== "all";

  const handleClear = () => {
    setFilterYear("all");
    setFilterCast("all");
    setFilterDept("all");
  };

  if (data === null) {
    return (
      <section className="cutoffs-section">
        <div className="container">
          <SectionHeading
            title="Cutoffs"
            subtitle="Previous year cutoff marks"
          />
          <div className="cutoffs-skeleton">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="cutoffs-skeleton-row" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!data.length) {
    return (
      <section className="cutoffs-section">
        <div className="container">
          <SectionHeading
            title="Cutoffs"
            subtitle="Previous year cutoff marks"
          />
          <ComingSoon message="Cutoff data will appear here once added in Strapi." />
        </div>
      </section>
    );
  }

  return (
    <section className="cutoffs-section" id="cutoffs">
      <div className="cutoffs-bg-glow" />
      <div className="container">
        <SectionHeading
          title="Cutoffs"
          subtitle="Previous year cutoff marks"
        />

        <div className="cutoffs-filters">
          <HiOutlineAdjustmentsHorizontal className="cutoffs-filters-icon" />

          <select
            className="cutoffs-select"
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
          >
            <option value="all">All Years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            className="cutoffs-select"
            value={filterCast}
            onChange={(e) => setFilterCast(e.target.value)}
          >
            <option value="all">All Casts</option>
            {casts.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="cutoffs-select"
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {clearAll && (
            <button
              className="cutoffs-filter-clear"
              onClick={handleClear}
              title="Clear all filters"
            >
              <HiOutlineXMark />
            </button>
          )}
        </div>

        <div className="cutoffs-table-wrapper">
          <table className="cutoffs-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Cast</th>
                <th>Department</th>
                <th className="th-round">Round 1</th>
                <th className="th-round">Round 2</th>
                <th className="th-round">Round 3</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {filtered.length > 0 ? (
                  filtered.map((row, index) => (
                    <motion.tr
                      key={row.id}
                      className="cutoffs-table-row"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{
                        duration: 0.3,
                        delay: index * 0.04,
                        ease: "easeOut",
                      }}
                      layout
                    >
                      <td>
                        <span className="td-year">{row.year}</span>
                      </td>
                      <td>
                        <span className="td-cast">{row.cast}</span>
                      </td>
                      <td className="td-dept">
                        {row.department || (
                          <span className="cutoffs-na">&mdash;</span>
                        )}
                      </td>
                      {[row.r1, row.r2, row.r3].map((val, ci) => (
                        <td key={ci} className="td-round">
                          {val != null ? (
                            <span className="round-val">{val}%</span>
                          ) : (
                            <span className="cutoffs-na">&mdash;</span>
                          )}
                        </td>
                      ))}
                    </motion.tr>
                  ))
                ) : (
                  <motion.tr
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={6} className="cutoffs-empty">
                      No cutoff data matches the selected filters.
                    </td>
                  </motion.tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

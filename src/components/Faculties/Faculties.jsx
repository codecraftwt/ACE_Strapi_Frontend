import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineAcademicCap,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineAdjustmentsHorizontal,
  HiOutlineBuildingLibrary,
  HiOutlineXMark,
  HiOutlineBriefcase,
} from "react-icons/hi2";
import config from "../../config.js";
import { CoursesSkeleton } from "../Loader/Loader";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Faculties.css";

export default function Faculties() {
  const [faculties, setFaculties] = useState(null);
  const [filterDept, setFilterDept] = useState("all");
  const [filterDesignation, setFilterDesignation] = useState("all");

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/faculties?populate=*`
        );
        if (res.data?.length) {
          setFaculties(
            res.data.map((item) => ({
              id: item.id,
              name: item.Name || "",
              designation: item.designation || "",
              qualification: item.qualification || "",
              email: item.Email || "",
              phone: item.Phone || "",
              experience: item.Exprience || "",
              joiningDate: item.Joining_date || "",
              department: item.department?.deptName || "",
              photo: item.Profile_photo?.[0]?.url
                ? `${config.BASE_URL}${item.Profile_photo[0].url}`
                : null,
            }))
          );
        } else {
          setFaculties([]);
        }
      } catch {
        setFaculties([]);
      }
    })();
  }, []);

  const departments = useMemo(
    () =>
      faculties
        ? [...new Set(faculties.map((f) => f.department).filter(Boolean))]
        : [],
    [faculties]
  );

  const designations = useMemo(
    () =>
      faculties
        ? [...new Set(faculties.map((f) => f.designation).filter(Boolean))]
        : [],
    [faculties]
  );

  const filtered = useMemo(() => {
    if (!faculties) return [];
    return faculties.filter((f) => {
      const deptMatch = filterDept === "all" || f.department === filterDept;
      const desigMatch =
        filterDesignation === "all" || f.designation === filterDesignation;
      return deptMatch && desigMatch;
    });
  }, [faculties, filterDept, filterDesignation]);

  const grouped = useMemo(() => {
    const map = {};
    for (const f of filtered) {
      const key = f.department || "Other";
      if (!map[key]) map[key] = [];
      map[key].push(f);
    }
    return Object.entries(map).sort(([a], [b]) => {
      if (a === "Other") return 1;
      if (b === "Other") return -1;
      return a.localeCompare(b);
    });
  }, [filtered]);

  if (faculties === null) return <CoursesSkeleton />;
  if (!faculties.length)
    return (
      <section className="faculties-section">
        <div className="container">
          <ComingSoon message="Faculty data will appear here once added in Strapi." />
        </div>
      </section>
    );

  return (
    <section className="faculties-section" id="faculties">
      <div className="container">
        <div className="faculties-top">
          <div className="faculties-heading">
            <HiOutlineAcademicCap className="faculties-heading-icon" />
            <div>
              <h2 className="faculties-title">Our Faculty</h2>
              <p className="faculties-subtitle">
                Meet our dedicated team of educators and researchers
              </p>
            </div>
          </div>

          <div className="faculties-filters">
            <HiOutlineAdjustmentsHorizontal className="faculties-filter-icon" />
            <div className="faculties-filter-group">
              <select
                className="faculties-select"
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
              >
                <option value="all">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <select
                className="faculties-select"
                value={filterDesignation}
                onChange={(e) => setFilterDesignation(e.target.value)}
              >
                <option value="all">All Designations</option>
                {designations.map((desig) => (
                  <option key={desig} value={desig}>
                    {desig}
                  </option>
                ))}
              </select>
              {(filterDept !== "all" || filterDesignation !== "all") && (
                <button
                  className="faculties-filter-clear"
                  onClick={() => {
                    setFilterDept("all");
                    setFilterDesignation("all");
                  }}
                  title="Clear filters"
                >
                  <HiOutlineXMark />
                </button>
              )}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {grouped.length > 0 ? (
            grouped.map(([dept, members], gi) => (
              <motion.div
                key={dept}
                className="faculties-department"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, delay: gi * 0.08 }}
              >
                <div className="faculties-dept-heading">
                  <HiOutlineBuildingLibrary className="faculties-dept-icon" />
                  <h3>{dept}</h3>
                  <span className="faculties-dept-count">{members.length}</span>
                </div>

                <div className="faculties-grid">
                  {members.map((faculty, index) => (
                    <motion.div
                      key={faculty.id}
                      className="faculty-card"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{
                        duration: 0.35,
                        delay: index * 0.05,
                        ease: "easeOut",
                      }}
                      layout
                    >
                      <div className="faculty-card-top">
                        <div className="faculty-card-img">
                          {faculty.photo ? (
                            <img src={faculty.photo} alt={faculty.name} />
                          ) : (
                            <span>{faculty.name.charAt(0)}</span>
                          )}
                        </div>
                        <div className="faculty-card-info">
                          <h3>{faculty.name}</h3>
                          <span className="faculty-card-designation">
                            {faculty.designation || "—"}
                          </span>
                        </div>
                      </div>

                      <div className="faculty-card-body">
                        <div className="faculty-card-row">
                          <HiOutlineAcademicCap className="faculty-card-icon" />
                          <span>{faculty.qualification || "—"}</span>
                        </div>
                        <div className="faculty-card-row">
                          <HiOutlineBriefcase className="faculty-card-icon" />
                          <span>{faculty.experience || "—"}</span>
                        </div>
                        <div className="faculty-card-row">
                          <HiOutlineEnvelope className="faculty-card-icon" />
                          {faculty.email ? (
                            <a href={`mailto:${faculty.email}`}>{faculty.email}</a>
                          ) : (
                            <span>—</span>
                          )}
                        </div>
                        <div className="faculty-card-row">
                          <HiOutlinePhone className="faculty-card-icon" />
                          {faculty.phone ? (
                            <a href={`tel:${faculty.phone}`}>{faculty.phone}</a>
                          ) : (
                            <span>—</span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div
              key="empty"
              className="faculties-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              No faculty members match the selected filters.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

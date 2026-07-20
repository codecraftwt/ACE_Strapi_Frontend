import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineAcademicCap,
  HiOutlineClock,
  HiOutlineUserGroup,
  HiOutlineAdjustmentsHorizontal,
  HiOutlineBuildingLibrary,
  HiOutlineBanknotes,
  HiOutlineXMark,
} from "react-icons/hi2";
import config from "../../config.js";
import { CoursesSkeleton } from "../Loader/Loader";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Courses.css";

export default function Courses() {
  const [courses, setCourses] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/courses?populate=*`
        );
        if (res.data?.length) {
          setCourses(
            res.data.map((item) => ({
              id: item.id,
              name: item.courseName || "",
              duration: item.duration || "",
              intake: item.intake || "",
              eligibility: item.eligibility || "",
              baseFeeAmount: item.baseFeeAmount,
              department: item.department?.deptName || "",
            }))
          );
        } else {
          setCourses([]);
        }
      } catch {
        setCourses([]);
      }
    })();
  }, []);

  const departments = useMemo(
    () =>
      courses
        ? [...new Set(courses.map((c) => c.department).filter(Boolean))]
        : [],
    [courses]
  );

  const filtered = useMemo(() => {
    if (!courses) return [];
    return filter === "all"
      ? courses
      : courses.filter((c) => c.department === filter);
  }, [courses, filter]);

  if (courses === null) return <CoursesSkeleton />;
  if (!courses.length)
    return (
      <section className="courses-section">
        <div className="container">
          <ComingSoon message="Courses will appear here once added in Strapi." />
        </div>
      </section>
    );

  return (
    <section className="courses-section" id="courses">
      <div className="container">
        <div className="courses-top">
          <div className="courses-heading">
            <HiOutlineAcademicCap className="courses-heading-icon" />
            <div>
              <h2 className="courses-title">Courses Offered</h2>
              <p className="courses-subtitle">
                Explore our comprehensive range of academic programs
              </p>
            </div>
          </div>

          <div className="courses-filter">
            <HiOutlineAdjustmentsHorizontal className="courses-filter-icon" />
            <select
              className="courses-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {filter !== "all" && (
              <button
                className="courses-filter-clear"
                onClick={() => setFilter("all")}
                title="Clear filter"
              >
                <HiOutlineXMark />
              </button>
            )}
          </div>
        </div>

        <div className="courses-table-wrapper">
          <table className="courses-table">
            <thead>
              <tr>
                <th>
                  <HiOutlineAcademicCap />
                  <span>Course Name</span>
                </th>
                <th>
                  <HiOutlineClock />
                  <span>Duration</span>
                </th>
                <th>
                  <HiOutlineUserGroup />
                  <span>Intake</span>
                </th>
                <th>Eligibility</th>
                <th>
                  <HiOutlineBanknotes />
                  <span>Base Fee (₹)</span>
                </th>
                <th>
                  <HiOutlineBuildingLibrary />
                  <span>Department</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {filtered.length > 0 ? (
                  filtered.map((course, index) => (
                    <motion.tr
                      key={course.id}
                      className="courses-table-row"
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
                      <td className="td-name">
                        <span>{course.name}</span>
                      </td>
                      <td>
                        <span className="td-badge td-badge--duration">
                          {course.duration}
                        </span>
                      </td>
                      <td>
                        <span className="td-badge td-badge--intake">
                          {course.intake}
                        </span>
                      </td>
                      <td className="td-eligibility">
                        {course.eligibility || "—"}
                      </td>
                      <td>
                        <span className="td-badge td-badge--dept">
                          {course.baseFeeAmount != null ? `₹${course.baseFeeAmount.toLocaleString()}` : "—"}
                        </span>
                      </td>
                      <td>
                        {course.department ? (
                          <span className="td-badge td-badge--dept">
                            {course.department}
                          </span>
                        ) : (
                          <span className="td-badge td-badge--none">
                            Not assigned
                          </span>
                        )}
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <motion.tr
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={6} className="courses-empty">
                      No courses found for this department.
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

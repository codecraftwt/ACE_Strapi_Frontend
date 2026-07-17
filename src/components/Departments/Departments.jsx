import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  HiOutlineMapPin,
  HiOutlineUserGroup,
  HiOutlineArrowRight,
} from "react-icons/hi2";
import config from "../../config.js";
import { DepartmentsSkeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Departments.css";

function extractText(blocks) {
  return blocks
    ?.filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter((c) => c.type === "text" && c.text.trim())
    .map((c) => c.text)
    .join(" ") || "";
}

function extractList(blocks) {
  return blocks
    ?.filter((b) => b.type === "paragraph")
    .map((b) =>
      b.children
        .filter((c) => c.type === "text")
        .map((c) => c.text)
        .join("")
        .trim()
    )
    .filter((t) => t.length > 0)
    .map((t) => t.replace(/^[•\-*]\s*/, "")) || [];
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function Departments({ search: externalSearch }) {
  const [departments, setDepartments] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/departments?populate=*`
        );
        if (res.data?.length) {
          setDepartments(
            res.data.map((item) => ({
              id: item.documentId || item.id,
              name: item.deptName || "",
              description: extractText(item.description),
              location: item.location || "",
              headName: item.HeadName || "",
              headPhoto: item.headProfilePhoto
                ? {
                    url: `${config.BASE_URL}${item.headProfilePhoto.url}`,
                    alt:
                      item.headProfilePhoto.alternativeText ||
                      item.HeadName ||
                      "Head of Department",
                  }
                : null,
              achievements: extractList(item.achievements),
              courses: (item.courses || []).map((c) => ({
                id: c.id,
                name: c.courseName || "",
                duration: c.duration || "",
                intake: c.intake || "",
                eligibility: c.eligibility || "",
              })),
              photos: (item.Photos || []).map((p) => ({
                url: `${config.BASE_URL}${p.url}`,
                alt: p.alternativeText || "",
              })),
            }))
          );
        } else {
          setDepartments([]);
        }
      } catch {
        setDepartments([]);
      }
    })();
  }, []);

  if (departments === null) return <DepartmentsSkeleton />;
  if (!departments.length)
    return (
      <section className="dept-section">
        <div className="container">
          <SectionHeading title="Departments" />
          <ComingSoon message="Departments will appear here once added in Strapi." />
        </div>
      </section>
    );

  return (
    <section className="dept-section" id="departments">
      <div className="container">
        <SectionHeading title="Departments" subtitle="Explore our academic programs" />

        <motion.div
          className="dept-list"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {departments.length === 0 ? (
            <ComingSoon message="Departments will appear here once added in Strapi." />
          ) : (
            departments.map((dept, index) => (
              <motion.div
                key={dept.id}
                className="dept-detail-card"
                variants={cardVariants}
              >
                <div
                  className={`dept-detail-inner ${index % 2 !== 0 ? "dept-detail-inner--reverse" : ""}`}
                >
                  <div className="dept-detail-photo-col">
                    {dept.headPhoto ? (
                      <div className="dept-head-photo-frame">
                        <img
                          src={dept.headPhoto.url}
                          alt={dept.headPhoto.alt}
                          className="dept-head-photo"
                        />
                      </div>
                    ) : (
                      <div className="dept-head-photo-frame dept-head-photo-placeholder">
                        <HiOutlineUserGroup />
                      </div>
                    )}
                  </div>
                  <div className="dept-detail-info-col">
                    <h3 className="dept-detail-name">{dept.name}</h3>
                    <div className="dept-detail-divider" />
                    {dept.headName && (
                      <div className="dept-head-info">
                        <span className="dept-head-label">
                          Head of Department
                        </span>
                        <h4 className="dept-head-name">{dept.headName}</h4>
                      </div>
                    )}
                    {dept.description && (
                      <p className="dept-desc">{dept.description}</p>
                    )}
                    {dept.location && (
                      <div className="dept-location">
                        <HiOutlineMapPin />
                        <span>{dept.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="dept-card-footer">
                  <Link to={`/department/${dept.id}`} className="dept-view-btn">
                    View Details
                    <HiOutlineArrowRight />
                  </Link>
                </div>

              </motion.div>
            ))
          )}
        </motion.div>
      </div>
    </section>
  );
}



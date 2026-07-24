import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import config from "../../../config";

const ease = [0.22, 1, 0.36, 1];
const PAGE_SIZE = 8;

const pageSlide = {
  enter: (dir) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -80 : 80, opacity: 0 }),
};

export default function IQACCommittee() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/about?populate[iqac][populate]=*`
        );
        const iqac = res.data?.iqac || {};
        setMembers(iqac.iqacCommitteeMembers || iqac.committeeMembers || []);
      } catch (err) {
        console.error("IQAC Committee fetch error:", err);
        setError("Failed to load committee data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const totalPages = Math.ceil(members.length / PAGE_SIZE);
  const pageMembers = members.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const goPage = (next) => {
    setDirection(next > page ? 1 : -1);
    setPage(next);
  };

  return (
    <section className="iqc">
      <div className="iqc-hero">
        <div className="iqc-hero-bg">
          <div className="iq-hero-shape iq-hero-shape-1" />
          <div className="iq-hero-shape iq-hero-shape-2" />
          <div className="iq-hero-shape iq-hero-shape-3" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease }}
        >
          <Link to="/InternalQAC" className="iqc-back">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to IQAC
          </Link>
        </motion.div>

        <motion.h1
          className="iqc-hero-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06, ease }}
        >
          IQAC Committee Members
        </motion.h1>
        <motion.div
          className="iqc-hero-rule"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.12, ease }}
        />
        <motion.p
          className="iqc-hero-sub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          Internal Quality Assurance Cell — Driving Institutional Excellence
        </motion.p>

        {/* Member count badge */}
        {!loading && members.length > 0 && (
          <motion.div
            className="iqc-hero-badge"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.25, ease }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87" />
              <path d="M16 3.13a4 4 0 010 7.75" />
            </svg>
            {members.length} Members
          </motion.div>
        )}
      </div>

      <div className="iqc-content">
        {loading && (
          <div className="iq-status">
            <div className="iq-spinner" />
          </div>
        )}

        {error && <p className="iq-status iq-err">{error}</p>}

        {!loading && !error && (
          <>
            {/* Pagination (Top) */}
            {totalPages > 1 && (
              <motion.div
                className="iqc-pagination"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1, ease }}
              >
                <button
                  className="iqc-page-btn"
                  disabled={page === 0}
                  onClick={() => goPage(page - 1)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>

                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    className={`iqc-page-dot ${i === page ? "iqc-page-active" : ""}`}
                    onClick={() => {
                      setDirection(i > page ? 1 : -1);
                      setPage(i);
                    }}
                  >
                    <span className="iqc-page-num">{i + 1}</span>
                  </button>
                ))}

                <button
                  className="iqc-page-btn"
                  disabled={page === totalPages - 1}
                  onClick={() => goPage(page + 1)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>

                <span className="iqc-page-info">
                  Page {page + 1} of {totalPages}
                </span>
              </motion.div>
            )}

            {/* Desktop Table */}
            <motion.div
              className="iqc-table-wrap"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease }}
            >
              <table className="iqc-table">
                <thead>
                  <tr>
                    <th className="iqc-th-num">No.</th>
                    <th className="iqc-th-name">Name</th>
                    <th className="iqc-th-desig">Designation</th>
                    <th className="iqc-th-pos">Position</th>
                  </tr>
                </thead>
              </table>

              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={page}
                  custom={direction}
                  variants={pageSlide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 350, damping: 35 },
                    opacity: { duration: 0.25 },
                  }}
                >
                  <table className="iqc-table">
                    <tbody>
                      {pageMembers.map((member, i) => (
                        <tr key={member.id || page * PAGE_SIZE + i}>
                          <td className="iqc-td-num">
                            <span className="iqc-num">
                              {String(page * PAGE_SIZE + i + 1).padStart(2, "0")}
                            </span>
                          </td>
                          <td className="iqc-td-name">
                            <span className="iqc-name-text">
                              {member.name || member.personName}
                            </span>
                          </td>
                          <td className="iqc-td-desig">
                            {member.designation}
                          </td>
                          <td className="iqc-td-pos">
                            <span className="iqc-position-badge">
                              {member.position || member.role || "Member"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Mobile Cards */}
            <div className="iqc-cards">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={page}
                  custom={direction}
                  variants={pageSlide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 350, damping: 35 },
                    opacity: { duration: 0.25 },
                  }}
                >
                  {pageMembers.map((member, i) => (
                    <motion.div
                      className="iqc-card"
                      key={member.id || page * PAGE_SIZE + i}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: i * 0.04,
                        ease,
                      }}
                    >
                      <div className="iqc-card-num">
                        <span className="iqc-num">
                          {String(page * PAGE_SIZE + i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="iqc-card-info">
                        <div className="iqc-name-text">
                          {member.name || member.personName}
                        </div>
                        <div className="iqc-position-badge" style={{ marginTop: 4 }}>
                          {member.designation}
                        </div>
                        {member.position && member.position !== member.designation && (
                          <div className="iqc-position-badge" style={{ marginTop: 2 }}>
                            {member.position}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {!loading && members.length === 0 && (
              <p
                style={{
                  textAlign: "center",
                  color: "#64748B",
                  padding: "40px 0",
                }}
              >
                No committee members found.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

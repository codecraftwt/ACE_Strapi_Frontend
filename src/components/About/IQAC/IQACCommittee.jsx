import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import config from "../../../config";

const ease = [0.22, 1, 0.36, 1];

export default function IQACCommittee() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  return (
    <section className="iqc">
      <div className="iq-hero-shapes">
        <div className="iq-hero-shape iq-hero-shape-1" />
        <div className="iq-hero-shape iq-hero-shape-2" />
      </div>

      <div className="iqc-hero">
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
        <motion.p
          className="iqc-hero-sub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          Internal Quality Assurance Cell — Driving Institutional Excellence
        </motion.p>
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
                    <th>No.</th>
                    <th>Name</th>
                    <th>Designation</th>
                    <th>Position</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member, i) => (
                    <motion.tr
                      key={member.id || i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: 0.2 + i * 0.04,
                        ease,
                      }}
                    >
                      <td>
                        <span className="iqc-num">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </td>
                      <td className="iqc-name">
                        {member.name || member.personName}
                      </td>
                      <td>{member.designation}</td>
                      <td className="iqc-position">
                        {member.position || member.role || "Member"}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </motion.div>

            {/* Mobile Cards */}
            <div className="iqc-cards">
              {members.map((member, i) => (
                <motion.div
                  className="iqc-card"
                  key={member.id || i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.15 + i * 0.05,
                    ease,
                  }}
                >
                  <div className="iqc-card-num">
                    <span className="iqc-num">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div>
                    <div className="iqc-name">
                      {member.name || member.personName}
                    </div>
                    <div className="iqc-position" style={{ marginTop: 4 }}>
                      {member.designation}
                    </div>
                    {member.position && member.position !== member.designation && (
                      <div className="iqc-position" style={{ marginTop: 2 }}>
                        {member.position}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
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

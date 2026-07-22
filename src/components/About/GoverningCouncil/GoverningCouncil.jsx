import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../../config";
import "./GoverningCouncil.css";

export default function GoverningCouncil() {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/about?populate[governingCouncil][populate]=*`
        );
        setMembers(data.data?.governingCouncil || []);
      } catch (err) {
        console.error("Governing Council fetch error:", err);
      }
    }
    fetchData();
  }, []);

  if (!members.length) return null;

  const ease = [0.16, 1, 0.3, 1];

  const stagger = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.04, delayChildren: 0.1 }
    }
  };

  const rowUp = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease }
    }
  };

  return (
    <section className="gc-section">
      <div className="gc-bg-pattern" />
      <div className="gc-container">

        <motion.div
          className="gc-header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease }}
        >
          <span className="gc-label">GOVERNANCE</span>
          <h2 className="gc-title">Governing Council</h2>
          <p className="gc-subtitle">
            A distinguished body steering the institution towards excellence
          </p>
        </motion.div>

        <motion.div
          className="gc-table-wrap"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
        >
          {/* Table Header */}
          <div className="gc-table-header">
            <div className="gc-col gc-col-sno">#</div>
            <div className="gc-col gc-col-name">Name</div>
            <div className="gc-col gc-col-desig">Designation</div>
            <div className="gc-col gc-col-pos">Position</div>
          </div>

          {/* Table Rows */}
          {members.map((member) => (
            <motion.div
              className="gc-row"
              key={member.id}
              variants={rowUp}
              whileHover={{ x: 6, transition: { duration: 0.25 } }}
            >
              <div className="gc-col gc-col-sno">
                <span className="gc-sno-badge">{member.serialNo}</span>
              </div>
              <div className="gc-col gc-col-name">
                <span className="gc-person-name">{member.personName}</span>
              </div>
              <div className="gc-col gc-col-desig">
                <span>{member.designation}</span>
              </div>
              <div className="gc-col gc-col-pos">
                <span className="gc-pos-tag">{member.position}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}

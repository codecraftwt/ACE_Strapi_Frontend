import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../../config";
import "./OfficeAdministration.css";

export default function OfficeAdministration() {
  const [staff, setStaff] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/about?populate[officeAdministration][populate]=*`
        );
        setStaff(data.data?.officeAdministration || []);
      } catch (err) {
        console.error("Office Administration fetch error:", err);
      }
    }
    fetchData();
  }, []);

  if (!staff.length) return null;

  const ease = [0.22, 1, 0.36, 1];

  const stagger = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.035, delayChildren: 0.1 }
    }
  };

  const rowUp = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease }
    }
  };

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <section className="oa">

      {/* ─── Hero ─── */}
      <div className="oa-hero">
        <motion.span
          className="oa-hero-label"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease }}
        >
          Administrative Directory
        </motion.span>
        <motion.div
          className="oa-hero-line"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
        />
        <motion.h1
          className="oa-hero-title"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2, ease }}
        >
          Office Administration
        </motion.h1>
        <motion.p
          className="oa-hero-subtitle"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.35 }}
        >
          Dedicated professionals ensuring efficient institutional operations
          and academic support.
        </motion.p>
      </div>

      {/* ─── Table ─── */}
      <div className="oa-table-section">
        <motion.div
          className="oa-table-wrap"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.7, ease }}
        >
          {/* Desktop Table */}
          <table className="oa-table">
            <thead>
              <tr>
                <th className="oa-th-no">No.</th>
                <th className="oa-th-name">Name</th>
                <th className="oa-th-desig">Designation</th>
                <th className="oa-th-contact">Contact</th>
              </tr>
            </thead>
            <motion.tbody
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {staff.map((person, i) => (
                <motion.tr
                  className="oa-row"
                  key={person.id}
                  variants={rowUp}
                >
                  <td className="oa-td-no">
                    <span className="oa-sno">{pad(i + 1)}</span>
                  </td>
                  <td className="oa-td-name">{person.personName}</td>
                  <td className="oa-td-desig">{person.designation}</td>
                  <td className="oa-td-contact">
                    <a href={`tel:${person.mobileNo}`} className="oa-phone">
                      <svg className="oa-phone-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M3 5.5C3 12.4 7.6 17 14.5 17l1.8-.7c.5-.2.7-.8.5-1.3l-2-3.5c-.2-.4-.7-.5-1-.3l-1.8 1.2c-2.2-1.2-4-3-5.2-5.2l1.2-1.8c.2-.3.1-.8-.3-1L6.2 4.2c-.5-.2-1.1 0-1.3.5L3 5.5Z"/>
                      </svg>
                      <span>{person.mobileNo}</span>
                    </a>
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>

          {/* Mobile Cards */}
          <motion.div
            className="oa-cards"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {staff.map((person, i) => (
              <motion.div
                className="oa-card"
                key={person.id}
                variants={rowUp}
              >
                <div className="oa-card-top">
                  <span className="oa-sno">{pad(i + 1)}</span>
                  <a href={`tel:${person.mobileNo}`} className="oa-phone">
                    <svg className="oa-phone-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 5.5C3 12.4 7.6 17 14.5 17l1.8-.7c.5-.2.7-.8.5-1.3l-2-3.5c-.2-.4-.7-.5-1-.3l-1.8 1.2c-2.2-1.2-4-3-5.2-5.2l1.2-1.8c.2-.3.1-.8-.3-1L6.2 4.2c-.5-.2-1.1 0-1.3.5L3 5.5Z"/>
                    </svg>
                    <span>{person.mobileNo}</span>
                  </a>
                </div>
                <h4 className="oa-card-name">{person.personName}</h4>
                <span className="oa-card-role">{person.designation}</span>
              </motion.div>
            ))}
          </motion.div>

        </motion.div>
      </div>

    </section>
  );
}

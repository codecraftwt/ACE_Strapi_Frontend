import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../../config";
import "./CollegeAdministration.css";
export default function CollegeAdministration() {
  const [people, setPeople] = useState([]);
  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await axios.get(
          `${config.BASE_URL}/api/about`
        );
        setPeople(
          data.data?.collegeAdministration || []
        );
      } catch (err) {
        console.error(
          "College Administration fetch error:",
          err
        );
      }
    }
    fetchData();
  }, []);
  if (!people.length) return null;
  const ease = [0.22, 1, 0.36, 1];
  const rowAnimation = {
    hidden: {
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease
      }
    }
  };
  return (
    <section className="ca">
      {/* HEADER */}
      <div className="ca-hero">
        <motion.span
          className="ca-hero-label"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Administrative Directory
        </motion.span>
        <div className="ca-hero-line"></div>
        <p className="ca-hero-tagline">
          Office Administration Team
        </p>
      </div>
      {/* CONTENT */}
      <div className="oa-container">
        <div className="ca-section-label">
          <span>
            Office Administration
          </span>
        </div>
        <motion.div
          className="oa-table-wrapper"
          initial={{
            opacity: 0,
            y: 30
          }}
          whileInView={{
            opacity: 1,
            y: 0
          }}
          viewport={{
            once: true
          }}
          transition={{
            duration: .7
          }}
        >
          <table className="oa-table">
            <thead>
              <tr>
                <th>
                  No.
                </th>
                <th>
                  Name
                </th>
                <th>
                  Designation
                </th>
                <th>
                  Contact
                </th>
              </tr>
            </thead>
            <tbody>
              {
                people.map((person, index) => (
                  <motion.tr
                    key={person.id}
                    variants={rowAnimation}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{
                      once: true
                    }}
                  >
                    <td>
                      <span className="oa-number">
                        {
                          String(index + 1).padStart(2, "0")
                        }
                      </span>
                    </td>
                    <td>
                      <div className="oa-name">
                        {person.personName}
                      </div>
                    </td>
                    <td>
                      <span className="oa-designation">
                        {person.designation}
                      </span>
                    </td>
                    <td>
                      <a
                        href={`tel:${person.mobileNo}`}
                        className="oa-phone"
                      >
                        <span>
                          ☎
                        </span>
                        {person.mobileNo}
                      </a>
                    </td>
                  </motion.tr>
                ))
              }
            </tbody>
          </table>
        </motion.div>
      </div>
    </section>
  );
}
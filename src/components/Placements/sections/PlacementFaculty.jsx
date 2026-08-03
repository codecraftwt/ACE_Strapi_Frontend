import { motion } from "framer-motion";
import { HiOutlineUserGroup } from "react-icons/hi2";
import { EASE, sectionFade } from "./placementUtils";
import MediaImage from "../../common/MediaImage/MediaImage.jsx";

export default function PlacementFaculty({ faculty }) {
  if (!faculty?.length) return null;

  return (
    <motion.section
      className="plc-section"
      variants={sectionFade}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      <div className="plc-section-header">
        <motion.div
          className="plc-section-icon"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        >
          <HiOutlineUserGroup />
        </motion.div>
        <div>
          <h2 className="plc-section-title">Placement Faculty</h2>
          <p className="plc-section-sub">Dedicated team driving student career growth</p>
        </div>
      </div>

      <div className="plc-faculty-grid">
        {faculty.map((member, idx) => (
          <motion.div
            key={member.id}
            className="plc-faculty-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE }}
          >
            <div className="plc-faculty-card-inner">
              <div className="plc-faculty-front">
                {member.photo ? (
                  <MediaImage url={member.photo} alt={member.name} />
                ) : (
                  <div className="plc-faculty-photo-placeholder">
                    {member.name.split(" ").filter(Boolean).slice(-2).map((w) => w[0]).join("").toUpperCase()}
                  </div>
                )}
              </div>
              <div className="plc-faculty-back">
                {member.photo && (
                  <MediaImage url={member.photo} alt="" className="plc-faculty-back-bg" />
                )}
                <div className="plc-faculty-back-content">
                  <h3 className="plc-faculty-name">{member.name}</h3>
                  <div className="plc-faculty-divider" />
                  <p className="plc-faculty-desig">{member.designation}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

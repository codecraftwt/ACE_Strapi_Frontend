import { motion } from "framer-motion";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";
import { sectionFade, stagger, itemFade } from "./placementUtils";
import MediaImage from "../../common/MediaImage/MediaImage.jsx";

export default function PlacementLogos({ companyLogos }) {
  if (!companyLogos.length) return null;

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
          <HiOutlineBuildingOffice2 />
        </motion.div>
        <div>
          <h2 className="plc-section-title">Our Recruiters</h2>
          <p className="plc-section-sub">Trusted by industry leaders across the globe</p>
        </div>
      </div>

      <motion.div className="plc-logos-grid" variants={stagger} initial="hidden" whileInView="visible">
        {companyLogos.map((logo, index) => (
          <motion.div
            key={index}
            className="plc-logo-card"
            variants={itemFade}
            whileHover={{ y: -10, scale: 1.04 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <div className="plc-logo-glow" />
            <MediaImage url={logo.url} alt={logo.alt} className="plc-logo-img" />
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  );
}

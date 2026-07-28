import { motion } from "framer-motion";
import { HiOutlineTableCells } from "react-icons/hi2";
import { EASE, sectionFade } from "./placementUtils";

export default function PlacementBranchTable({ branchWise }) {
  if (!branchWise?.length) return null;

  return (
    <motion.div
      className="plc-section"
      variants={sectionFade}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
    >
      <div className="plc-section-header">
        <motion.div
          className="plc-section-icon"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        >
          <HiOutlineTableCells />
        </motion.div>
        <div>
          <h2 className="plc-section-title">Branch-wise Placements</h2>
          <p className="plc-section-sub">Offers accepted across engineering disciplines</p>
        </div>
      </div>

      <div className="plc-table-wrap">
        <table className="plc-branch-table">
          <thead>
            <tr>
              <th>Branch</th>
              <th>2023–24</th>
              <th>2024–25</th>
              <th>2025–26</th>
            </tr>
          </thead>
          <tbody>
            {branchWise.map((row, i) => (
              <motion.tr
                key={row.id}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, duration: 0.35, ease: EASE }}
              >
                <td className="plc-branch-name">{row.branch}</td>
                <td>{row.y2324}</td>
                <td>{row.y2425}</td>
                <td className="plc-branch-latest">{row.y2526}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

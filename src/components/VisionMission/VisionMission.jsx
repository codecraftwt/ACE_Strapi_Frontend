import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import config from "../../config.js";
import { VisionMissionSkeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./VisionMission.css";
import {
  HiOutlineEye,
  HiOutlineRocketLaunch,
} from "react-icons/hi2";
function extractText(blocks) {
  return blocks
    ?.filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter((c) => c.type === "text" && c.text.trim())
    .map((c) => c.text)
    .join(" ") || "";
}
export default function VisionMission() {
  const [data, setData] = useState(null);
  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/homes?populate=*`
        );
        const item = res.data?.[0];
        if (!item) return;
        setData({
          vision: extractText(item.Vision),
          mission: extractText(item.Mission),
        });
      } catch (_) {}
    })();
  }, []);
  if (data === null) return <VisionMissionSkeleton />;
  if (!data.vision && !data.mission) return null;
  return (
   <section className="vm-section" id="vision-mission">
  <div className="container">
    <SectionHeading
      title="Vision & Mission"
      subtitle="Our guiding principles that shape academic excellence, innovation, and the future of every learner."
    />
    <div className="vm-grid">
      {data.vision && (
        <motion.div
          className="vm-card vision-card"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="vm-icon">
            <HiOutlineEye />
          </div>
          <h3 className="vm-card-title">
            Our Vision
          </h3>
          <p className="vm-card-text">
            {data.vision}
          </p>
        </motion.div>
      )}
      {data.mission && (
        <motion.div
          className="vm-card mission-card"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: .15 }}
        >
          <div className="vm-icon mission-icon">
            <HiOutlineRocketLaunch />
          </div>
          <h3 className="vm-card-title">
            Our Mission
          </h3>
          <p className="vm-card-text">
            {data.mission}
          </p>
        </motion.div>
      )}
    </div>
  </div>
</section>
  );
}

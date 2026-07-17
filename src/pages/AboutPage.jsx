import About from "../components/About/About";
import VisionMission from "../components/VisionMission/VisionMission";

export default function AboutPage() {
  return (
    <>
      <div style={{ paddingTop: "10px" }} />
      <About  showAll/>
      <VisionMission />
    </>
  );
}

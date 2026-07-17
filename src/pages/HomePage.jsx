import Hero from "../components/Hero/Hero";
import Stats from "../components/Stats/Stats";
import About from "../components/About/About";
import VisionMission from "../components/VisionMission/VisionMission";
import Departments from "../components/Departments/Departments";
import Gallery from "../components/Gallery/Gallery";
import BannerPopup from "../components/BannerPopup/BannerPopup";

export default function HomePage() {
  return (
    <>
      <BannerPopup />
      <Hero />
      <Stats />
      <About showonly />
      <VisionMission />
   
      <Gallery limit={4} />
    </>
  );
}

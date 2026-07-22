import Hero from "../components/Hero/Hero";
import Stats from "../components/Stats/Stats";
import HomeAccredations from "../components/HomeAccredations/HomeAccredations";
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
      <HomeAccredations />
      <Gallery limit={4} />
    </>
  );
}

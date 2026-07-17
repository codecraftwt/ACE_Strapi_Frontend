import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";

export default function Layout() {
  const location = useLocation();
  const isDashboard = ["/dashboard", "/hod-dashboard", "/student-dashboard"].some(
    (route) => location.pathname === route || location.pathname === route + "/"
  );

  return (
    <>
      {!isDashboard && <Navbar />}
      <main>
        <Outlet />
      </main>
      {!isDashboard && <Footer />}
    </>
  );
}

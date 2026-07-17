import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import Layout from "./components/Layout/Layout";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import DepartmentPage from "./pages/DepartmentPage";
import CoursesPage from "./pages/CoursesPage";
import GalleryPage from "./pages/GalleryPage";
import VideoGalleryPage from "./pages/VideoGalleryPage";
import ContactPage from "./pages/ContactPage";
import NoticesPage from "./pages/NoticesPage";
import AchievementsPage from "./pages/AchievementsPage";
import CutoffsPage from "./pages/CutoffsPage";
import FacultyPage from "./pages/FacultyPage";
import PlacementsPage from "./pages/PlacementsPage";
import TestimonialsPage from "./pages/TestimonialsPage";
import AdmissionPage from "./pages/AdmissionPage";
import StudentLoginPage from "./pages/StudentLoginPage";
import StudentDashboardPage from "./pages/StudentDashboardPage";
import FacultyLogin from "./components/Faculties/FacultyLogin";
import FacultyRegister from "./components/Faculties/FacultyRegister";
import Facultydashboard from "./components/Dashboard/Faculty/facultydashboard";
import HODDashboard from "./components/Dashboard/HOD/HODDashboard";
import ScrollToTop from "./components/ScrollToTop";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ScrollToTop />
        <Toaster
          position="top-right"
          reverseOrder={false}
        />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<FacultyLogin />} />
            <Route path="/faculty-register" element={<FacultyRegister />} />
            <Route path="/dashboard" element={<Facultydashboard />} />
            <Route path="/hod-dashboard" element={<HODDashboard />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/department/:id" element={<DepartmentPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/videos" element={<VideoGalleryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/notices" element={<NoticesPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/cutoffs" element={<CutoffsPage />} />
            <Route path="/faculty" element={<FacultyPage />} />
            <Route path="/placements" element={<PlacementsPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/admission" element={<AdmissionPage />} />
            <Route path="/student-login" element={<StudentLoginPage />} />
            <Route path="/student-dashboard" element={<StudentDashboardPage />} />
          </Route>
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;

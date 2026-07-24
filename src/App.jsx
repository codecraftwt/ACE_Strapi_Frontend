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
import FacultyLayout from "./components/Dashboard/Faculty/FacultyLayout";
import FacultyDashboard from "./components/Dashboard/Faculty/FacultyDashboard";
import {
  ProfilePage,
  StudentsPage,
  AdmissionsPage,
  NoticesPage as FacultyNoticesPage,
  LeavesPage,
  SyllabusPage,
  TimetablePage,
  AttendancePage,
  FeeStructurePage,
  ResultsPage,
} from "./components/Dashboard/Faculty/FacultyPages";
import HODDashboard from "./components/Dashboard/HOD/HODDashboard";
import ExamManagement from "./components/Dashboard/ExamManagement/ExamManagement";
import CreateExam from "./components/Dashboard/ExamManagement/CreateExam";
import ExamDetails from "./components/Dashboard/ExamManagement/ExamDetails";
import ScrollToTop from "./components/ScrollToTop";
import { Toaster } from "react-hot-toast";

import AboutKitcoek from "./components/About/AboutKit/AboutKitcoek";
import FoundersTrustees from "./components/About/FoundersTrustees/FoundersTrustees";
import BoardOfDirectors from "./components/About/BoardOfDirectors/BoardOfDirectors";
import GoverningCouncil from "./components/About/GoverningCouncil/GoverningCouncil";
import DirectorPage from "./components/About/DirectorPage/DirectorPage";
import CollegeAdministration from "./components/About/CollegeAdministration/CollegeAdministration";
import OfficeAdministration from "./components/About/OfficeAdministration/OfficeAdministration";
import Milestones from "./components/About/Milestones/Milestones";
import IQAC from "./components/About/IQAC/IQAC";
import IQACCommittee from "./components/About/IQAC/IQACCommittee";
import FacultyList from "./components/About/FacultyList";
import NIRF from "./components/About/NIRF/NIRF";
import NBANAAC from "./components/About/NBANAAC";
import AICTEApproval from "./components/About/AICTEApproval";

import Undergraduate from "./components/Admission/Undergraduate/Undergraduate";
import Postgraduate from "./components/Admission/Postgraduate/Postgraduate";
import PhDAdmission from "./components/Admission/PhDAdmission";
import RulesRegulation from "./components/Admission/RulesRegulation";
import PhDResearchCenter from "./components/Admission/PhDResearchCenter";
import VocationalCourses from "./components/Admission/VocationalCourses";
import Scholarship from "./components/Admission/Scholarship";
import Enquiry from "./components/Admission/Enquiry";

import BiotechDept from "./components/Departments/BiotechDept";
import CivilDept from "./components/Departments/CivilDept";
import CivilEnvDept from "./components/Departments/CivilEnvDept";
import CSEDept from "./components/Departments/CSEDept";
import CSBSDept from "./components/Departments/CSBSDept";
import CSAIMLDept from "./components/Departments/CSAIMLDept";
import ElectricalDept from "./components/Departments/ElectricalDept";
import EandTDept from "./components/Departments/EandTDept";
import MechanicalDept from "./components/Departments/MechanicalDept";
import BasicSciencesDept from "./components/Departments/BasicSciencesDept";

import RulesRegUG from "./components/Academics/RulesRegUG";
import RulesRegPG from "./components/Academics/RulesRegPG";
import PolicyDocument from "./components/Academics/PolicyDocument";
import OnlineSyllabus from "./components/Academics/OnlineSyllabus";
import PaperPublication from "./components/Academics/PaperPublication";
import IPR from "./components/Academics/IPR";
import RnDPolicy from "./components/Academics/RnDPolicy";
import InternshipPolicy from "./components/Academics/InternshipPolicy";
import UGInternPolicy2024 from "./components/Academics/UGInternPolicy2024";
import UGInternPolicyNEP from "./components/Academics/UGInternPolicyNEP";
import PGInternshipPolicy from "./components/Academics/PGInternshipPolicy";
import InternshipGuidelines from "./components/Academics/InternshipGuidelines";
import StudentClubs from "./components/Academics/StudentClubs";
import VirtualLab from "./components/Academics/VirtualLab";

import AdminStaff from "./components/ExamCell/AdminStaff";
import ExamTimetable from "./components/ExamCell/ExamTimetable";
import ExamNotice from "./components/ExamCell/ExamNotice";
import ExamResult from "./components/ExamCell/ExamResult";

import ContactUs from "./components/Contact/ContactUs";
import CareerApply from "./components/Contact/CareerApply";
import Alumni from "./components/Alumni/Alumni";
import PlacementPage from "./components/Placements/PlacementPage";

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

            <Route path="/aboutKitcoek" element={<AboutKitcoek />} />
            <Route path="/foundertrustes" element={<FoundersTrustees />} />
            <Route path="/boardofdirectors" element={<BoardOfDirectors />} />
            <Route path="/governingcouncling" element={<GoverningCouncil />} />
            <Route path="/director" element={<DirectorPage />} />
            <Route path="/collegeadministration" element={<CollegeAdministration />} />
            <Route path="/office Administration" element={<OfficeAdministration />} />
            <Route path="/milestones" element={<Milestones />} />
            <Route path="/InternalQAC" element={<IQAC />} />
            <Route path="/iqac-committee" element={<IQACCommittee />} />
            <Route path="/FacultyList" element={<FacultyList />} />
            <Route path="/nirf" element={<NIRF />} />
            <Route path="/NBA_NAAC" element={<NBANAAC />} />
            <Route path="/aicte_approval" element={<AICTEApproval />} />

            <Route path="/undergraduate" element={<Undergraduate />} />
            <Route path="postgraduate" element={<Postgraduate />} />
            <Route path="/admissionform" element={<PhDAdmission />} />
            <Route path="/rules" element={<RulesRegulation />} />
            <Route path="/phdresearccenter" element={<PhDResearchCenter />} />
            <Route path="/vocational_courses" element={<VocationalCourses />} />
            <Route path="/sholarship" element={<Scholarship />} />
            <Route path="/enquiry" element={<Enquiry />} />

            <Route path="/biotechnolofy" element={<BiotechDept />} />
            <Route path="/civilEngineerning" element={<CivilDept />} />
            <Route path="/civil_env" element={<CivilEnvDept />} />
            <Route path="/CS_eng" element={<CSEDept />} />
            <Route path="/Comp_business" element={<CSBSDept />} />
            <Route path="/CS_AI_ML" element={<CSAIMLDept />} />
            <Route path="/electrical" element={<ElectricalDept />} />
            <Route path="/electronics_telecomm" element={<EandTDept />} />
            <Route path="/Mechanical" element={<MechanicalDept />} />
            <Route path="/basic_science_humanities" element={<BasicSciencesDept />} />

            <Route path="/Rules_reg_UG_NEP_2020" element={<RulesRegUG />} />
            <Route path="/Rules_reg_PG_NEP_2020" element={<RulesRegPG />} />
            <Route path="/policy_doucment" element={<PolicyDocument />} />
            <Route path="/Online_Syllabus" element={<OnlineSyllabus />} />
            <Route path="/paper_pub_det" element={<PaperPublication />} />
            <Route path="/IPR" element={<IPR />} />
            <Route path="/R_D_policy" element={<RnDPolicy />} />
            <Route path="/intership_policy" element={<InternshipPolicy />} />
            <Route path="/UG_intern_policy_2024-25" element={<UGInternPolicy2024 />} />
            <Route path="/UG_intern_policy_NEP_2026_27" element={<UGInternPolicyNEP />} />
            <Route path="/PG_intership_policy" element={<PGInternshipPolicy />} />
            <Route path="/guidelines_for _intership" element={<InternshipGuidelines />} />
            <Route path="/studnet_clubs" element={<StudentClubs />} />
            <Route path="/virtual_lab" element={<VirtualLab />} />

            <Route path="/admin_staff" element={<AdminStaff />} />
            <Route path="/examtimetable" element={<ExamTimetable />} />
            <Route path="/exam_notice" element={<ExamNotice />} />
            <Route path="/result" element={<ExamResult />} />

            <Route path="/admission_enquiry" element={<Enquiry />} />
            <Route path="/contact_us" element={<ContactUs />} />
            <Route path="/apply" element={<CareerApply />} />
            <Route path="/alumini" element={<Alumni />} />
            <Route path="/placement" element={<PlacementPage />} />
          </Route>
          <Route path="/dashboard" element={<FacultyLayout />}>
            <Route index element={<FacultyDashboard />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="admissions" element={<AdmissionsPage />} />
            <Route path="notices" element={<FacultyNoticesPage />} />
            <Route path="leaves" element={<LeavesPage />} />
            <Route path="syllabus" element={<SyllabusPage />} />
            <Route path="timetable" element={<TimetablePage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="exams">
              <Route index element={<ExamManagement />} />
              <Route path="create" element={<CreateExam />} />
              <Route path=":id" element={<ExamDetails />} />
            </Route>
            <Route path="fee-structure" element={<FeeStructurePage />} />
            <Route path="results" element={<ResultsPage />} />
          </Route>
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;

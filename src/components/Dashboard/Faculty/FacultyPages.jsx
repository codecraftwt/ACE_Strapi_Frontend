import { useOutletContext } from "react-router-dom";
import Profile from "../Profile/Profile";
import StudentEnquiry from "../StudentEnquiry/StudentEnquiry";
import StudentAdmissions from "../StudentAdmissions/StudentAdmissions";
import NoticeManagement from "../NoticeManagement/NoticeManagement";
import FacultyLeave from "../FacultyLeave/FacultyLeave";
import SyllabusManagement from "../SyllabusManagement/SyllabusManagement";
import TimeTableManagement from "../TimeTableManagement/TimeTableManagement";
import AttendanceRegister from "../AttendanceManagement/AttendanceRegister";
import ResultEntry from "../ExamManagement/ResultEntry";
import FeeStructure from "../FeeStructure/FeeStructure";
import CareerApplications from "../CareerApplications/CareerApplications";

function useFaculty() {
  return useOutletContext();
}

export function ProfilePage() {
  const { faculty } = useFaculty();
  return <Profile faculty={faculty} />;
}

export function StudentsPage() {
  const { faculty } = useFaculty();
  return <StudentEnquiry faculty={faculty} />;
}

export function AdmissionsPage() {
  const { faculty } = useFaculty();
  return <StudentAdmissions faculty={faculty} />;
}

export function NoticesPage() {
  const { faculty } = useFaculty();
  return <NoticeManagement faculty={faculty} />;
}

export function LeavesPage() {
  const { faculty } = useFaculty();
  return <FacultyLeave faculty={faculty} />;
}

export function SyllabusPage() {
  const { faculty } = useFaculty();
  return <SyllabusManagement faculty={faculty} />;
}

export function TimetablePage() {
  const { faculty } = useFaculty();
  return <TimeTableManagement faculty={faculty} />;
}

export function AttendancePage() {
  return <AttendanceRegister />;
}

export function FeeStructurePage() {
  const { faculty } = useFaculty();
  return <FeeStructure faculty={faculty} />;
}

export function ResultsPage() {
  const { faculty } = useFaculty();
  return <ResultEntry faculty={faculty} />;
}

export function CareerApplicationsPage() {
  const { faculty } = useFaculty();
  return <CareerApplications faculty={faculty} />;
}

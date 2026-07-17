import {
  HiOutlineBookOpen,
  HiOutlineChevronRight,
  HiOutlineCalendarDays,
} from "react-icons/hi2";

export default function AcademicHeader({ title, courseName, deptName, academicYear }) {
  return (
    <div className="sy-academic-header">
      <nav className="sy-breadcrumb" aria-label="Breadcrumb">
        <span>Academics</span>
        <HiOutlineChevronRight className="sy-breadcrumb-sep" />
        <span>Syllabus</span>
        <HiOutlineChevronRight className="sy-breadcrumb-sep" />
        <span className="sy-breadcrumb-current">{courseName}</span>
      </nav>

      <div className="sy-academic-header-body">
        <div className="sy-academic-header-left">
          <div className="sy-academic-icon-box">
            <HiOutlineBookOpen />
          </div>
          <div className="sy-academic-header-text">
            <h1 className="sy-academic-title">{title}</h1>
            <p className="sy-academic-course">{courseName}</p>
            <p className="sy-academic-dept">{deptName}</p>
          </div>
        </div>

        {academicYear && (
          <span className="sy-year-tag">
            <HiOutlineCalendarDays />
            {academicYear}
          </span>
        )}
      </div>
    </div>
  );
}

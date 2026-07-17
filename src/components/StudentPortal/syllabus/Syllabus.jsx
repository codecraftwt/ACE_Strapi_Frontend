import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { HiOutlineBookOpen } from "react-icons/hi2";
import config from "../../../config";
import AcademicHeader from "./AcademicHeader";
import SemesterTabs from "./SemesterTabs";
import SubjectsTable from "./SubjectsTable";
import "./Syllabus.css";

export default function Syllabus({ student }) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSem, setActiveSem] = useState(null);

  const deptDocId = student?.department?.documentId;
  const courseDocId = student?.course?.documentId;

  useEffect(() => {
    if (!deptDocId) return;
    setLoading(true);
    setError(null);

    const url =
      `${config.BASE_URL}/api/subjects` +
      `?populate[department]=true` +
      `&populate[course]=true` +
      `&populate[Document]=true`;

    axios
      .get(url)
      .then((res) => {
        const all = res?.data?.data || [];
        const matched = all.filter(
          (s) =>
            s?.department?.documentId === deptDocId &&
            (!courseDocId || s?.course?.documentId === courseDocId)
        );
        setSubjects(matched);
      })
      .catch(() => setError("Failed to load syllabus data. Please try again."))
      .finally(() => setLoading(false));
  }, [deptDocId, courseDocId]);

  const semesterGroups = useMemo(() => {
    const grouped = {};
    subjects.forEach((s) => {
      const sem = s.semester || "Unassigned";
      if (!grouped[sem]) grouped[sem] = [];
      grouped[sem].push(s);
    });
    const all = Object.entries(grouped)
      .map(([semester, items]) => ({ semester, items, id: semester }))
      .sort((a, b) => {
        const na = parseInt(a.semester.replace(/\D/g, ""), 10);
        const nb = parseInt(b.semester.replace(/\D/g, ""), 10);
        return na - nb;
      });
    const studentSem = student?.Semester;
    if (studentSem) {
      return all.filter((g) => g.id === studentSem);
    }
    return all;
  }, [subjects, student?.Semester]);

  useEffect(() => {
    if (semesterGroups.length > 0 && !activeSem) {
      setActiveSem(semesterGroups[0].id);
    }
  }, [semesterGroups, activeSem]);

  if (loading) {
    return (
      <div className="sy-page">
        <div className="sy-skeleton-header" />
        <div className="sy-skeleton-tabs" />
        <div className="sy-skeleton-table" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="sy-page">
        <div className="sy-state-card sy-state-card--error">
          <div className="sy-state-icon sy-state-icon--error">!</div>
          <h3>Unable to Load Syllabus</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (semesterGroups.length === 0) {
    return (
      <div className="sy-page">
        <div className="sy-state-card sy-state-card--empty">
          <div className="sy-state-icon sy-state-icon--empty">
            <HiOutlineBookOpen />
          </div>
          <h3>No Syllabus Available</h3>
          <p>
            The syllabus for your course has not been published yet.
            Please contact the academic office for more information.
          </p>
        </div>
      </div>
    );
  }

  const active = semesterGroups.find((g) => g.id === activeSem) || semesterGroups[0];
  const courseName = student?.course?.courseName || "Course";
  const deptName = student?.department?.deptName || "Department";

  return (
    <div className="sy-page">
      <AcademicHeader
        title="Syllabus"
        courseName={courseName}
        deptName={deptName}
      />

      <SemesterTabs
        groups={semesterGroups}
        activeId={activeSem}
        onSelect={setActiveSem}
      />

      <div className="sy-content" key={active.id}>
        <SubjectsTable subjects={active.items} />
      </div>
    </div>
  );
}

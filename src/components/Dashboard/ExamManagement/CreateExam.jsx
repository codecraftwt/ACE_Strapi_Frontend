import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  HiOutlineArrowLeft,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineDocumentText,
} from "react-icons/hi2";
import { examApi } from "../../../services/examService";
import "./ExamManagement.css";

const EXAM_TYPES = [
  { label: "Unit Test", value: "Unit Test " },
  { label: "Internal", value: "Internal" },
  { label: "Semester Exam", value: "Semester Exam" },
];

const STATUS_OPTIONS = ["Draft", "Published", "Completed"];

const ALL_SEMESTERS = [
  "Semester 1", "Semester 2", "Semester 3", "Semester 4",
  "Semester 5", "Semester 6", "Semester 7", "Semester 8",
];

export default function CreateExam() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editDocumentId = searchParams.get("edit");

  const [faculty, setFaculty] = useState(null);
  const [facultySubjects, setFacultySubjects] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [existingExam, setExistingExam] = useState(null);

  const [examName, setExamName] = useState("");
  const [examType, setExamType] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [examStatus, setExamStatus] = useState("Draft");
  const [testDate, setTestDate] = useState("");
  const [testTime, setTestTime] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [subjectError, setSubjectError] = useState("");

  const isHod = faculty?.designation?.toLowerCase().trim() === "hod";

  useEffect(() => {
    const jwt = localStorage.getItem("jwt");
    if (!jwt) {
      navigate("/login");
      return;
    }
    const stored = JSON.parse(localStorage.getItem("faculty") || "{}");
    if (!stored.documentId) {
      toast.error("Faculty profile not found.");
      return;
    }
    setFaculty(stored);
    Promise.all([
      loadFacultySubjects(stored.documentId),
      loadCourses(),
    ]);

    if (editDocumentId) {
      loadExamForEdit(editDocumentId);
    }
  }, []);

  useEffect(() => {
    if (isHod && selectedCourse && semester) {
      loadAllSubjects(selectedCourse, semester);
    }
  }, [isHod, selectedCourse, semester]);

  const loadFacultySubjects = async (facultyDocId) => {
    setLoadingSubjects(true);
    try {
      const res = await examApi.getFacultySubjects(facultyDocId);
      const facultyData = res?.data?.[0];
      if (facultyData?.subjects) {
        setFacultySubjects(facultyData.subjects);
      }
    } catch {
      toast.error("Failed to load faculty subjects");
    } finally {
      setLoadingSubjects(false);
    }
  };

  const loadCourses = async () => {
    try {
      const res = await examApi.getCourses();
      setAllCourses(res?.data || []);
    } catch {
      // silently fail
    }
  };

  const loadAllSubjects = async (courseDocId, sem) => {
    if (!courseDocId || !sem) {
      setAllSubjects([]);
      return;
    }
    setLoadingSubjects(true);
    try {
      const res = await examApi.getSubjectsByCourseAndSemester(courseDocId, sem);
      setAllSubjects(res?.data || []);
    } catch {
      toast.error("Failed to load subjects");
    } finally {
      setLoadingSubjects(false);
    }
  };

  const loadExamForEdit = async (documentId) => {
    try {
      const res = await examApi.getExamById(documentId);
      const exam = res?.data;
      if (exam) {
        setIsEditing(true);
        setExistingExam(exam);
        setExamName(exam.examName || "");
        setExamType(exam.examTiype || "");
        setSelectedCourse(exam.course?.documentId || "");
        setSemester(exam.Semester || "");
        setExamStatus(exam.Examstatus || "Draft");
        setTestDate(exam.TestDate || "");
        setTestTime(exam.TestTime ? exam.TestTime.slice(0, 5) : "");
        setSelectedSubjects((exam.subjects || []).map((s) => s.documentId));
      }
    } catch {
      toast.error("Failed to load exam for editing");
    }
  };

  const availableCourses = useMemo(() => {
    if (!faculty?.department?.documentId) return [];
    const deptDocId = faculty.department.documentId;
    return allCourses.filter(
      (c) => c.department?.documentId === deptDocId
    );
  }, [allCourses, faculty]);

  const availableSemesters = useMemo(() => {
    if (!selectedCourse) return ALL_SEMESTERS;
    const course = allCourses.find((c) => c.documentId === selectedCourse);
    const durationStr = course?.duration || "";
    const yearsMatch = durationStr.match(/(\d+)/);
    const years = yearsMatch ? parseInt(yearsMatch[1], 10) : 0;
    if (years <= 0) return ALL_SEMESTERS;
    const totalSemesters = years * 2;
    return ALL_SEMESTERS.slice(0, totalSemesters);
  }, [allCourses, selectedCourse]);

  const subjectsToShow = useMemo(() => {
    if (!selectedCourse || !semester) return [];
    if (isHod && examType === "Semester Exam") return allSubjects;
    return facultySubjects.filter(
      (s) =>
        s.course?.documentId === selectedCourse &&
        s.semester === semester
    );
  }, [facultySubjects, allSubjects, selectedCourse, semester, isHod, examType]);

  const handleCourseChange = (courseDocId) => {
    setSelectedCourse(courseDocId);
    setSemester("");
    setSelectedSubjects([]);
    setSubjectError("");
    setAllSubjects([]);
  };

  const handleSemesterChange = (sem) => {
    setSemester(sem);
    setSelectedSubjects([]);
    setSubjectError("");
    if (isHod && selectedCourse) {
      loadAllSubjects(selectedCourse, sem);
    }
  };

  const handleSubjectToggle = (subjectId) => {
    setSubjectError("");
    if (examType === "Unit Test ") {
      setSelectedSubjects((prev) =>
        prev.includes(subjectId) ? [] : [subjectId]
      );
    } else {
      setSelectedSubjects((prev) =>
        prev.includes(subjectId)
          ? prev.filter((id) => id !== subjectId)
          : [...prev, subjectId]
      );
    }
  };

  const validate = () => {
    if (!examName.trim()) {
      toast.error("Exam name is required");
      return false;
    }
    if (!examType) {
      toast.error("Please select an exam type");
      return false;
    }
    if (!selectedCourse) {
      toast.error("Please select a course");
      return false;
    }
    if (!semester) {
      toast.error("Please select a semester");
      return false;
    }
    if (examType !== "Semester Exam") {
      if (!testDate) {
        toast.error("Please select a test date");
        return false;
      }
      if (!testTime) {
        toast.error("Please select a test time");
        return false;
      }
    }
    if (selectedSubjects.length === 0) {
      toast.error("Please select at least one subject");
      return false;
    }

    for (const subjectId of selectedSubjects) {
      const subject = subjectsToShow.find((s) => s.documentId === subjectId);
      if (!subject) {
        setSubjectError("You are not authorized to create an exam for this subject.");
        return false;
      }
      if (subject.course?.documentId !== selectedCourse) {
        setSubjectError(
          `Subject "${subject.subjectName}" does not belong to the selected course.`
        );
        return false;
      }
      if (subject.semester !== semester) {
        setSubjectError(
          `Subject "${subject.subjectName}" belongs to ${subject.semester}, but the exam is set to ${semester}.`
        );
        return false;
      }
    }

    if (examType === "Unit Test " && selectedSubjects.length > 1) {
      toast.error("Unit Test allows only one subject selection");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedCourseObj = availableCourses.find(
      (c) => c.documentId === selectedCourse
    );
    const userObj = JSON.parse(localStorage.getItem("user") || "{}");

    setIsSubmitting(true);
    try {
      const payload = {
        examName: examName.trim(),
        examTiype: examType,
        Semester: semester,
        course: selectedCourseObj?.documentId,
        department: faculty.department?.documentId,
        subjects: selectedSubjects,
        Examstatus: examStatus,
        users_permissions_user: userObj.documentId,
      };

      if (examType !== "Semester Exam") {
        payload.TestDate = testDate;
        payload.TestTime = testTime ? `${testTime}:00.000` : "";
      }

      let result;
      if (isEditing && existingExam) {
        const updatePayload = {
          examName: payload.examName,
          subjects: payload.subjects,
          Examstatus: payload.Examstatus,
        };
        if (examType !== "Semester Exam") {
          updatePayload.TestDate = payload.TestDate;
          updatePayload.TestTime = payload.TestTime;
        }
        result = await examApi.updateExam(
          existingExam.documentId,
          updatePayload
        );
      } else {
        result = await examApi.createExam(payload);
      }

      if (result.error) {
        toast.error(result.error.message || "Failed to save exam");
        return;
      }

      toast.success(
        isEditing ? "Exam updated successfully" : "Exam created successfully"
      );
      navigate("/dashboard/exams", { replace: true });
    } catch {
      toast.error("Failed to save exam");
    } finally {
      setIsSubmitting(false);
    }
  };

  const maxSubjects = examType === "Unit Test " ? 1 : Infinity;

  return (
    <div className="exam-management">
      <button
        className="em-detail-back"
        onClick={() => navigate("/dashboard/exams")}
      >
        <HiOutlineArrowLeft size={16} />
        Back to Exams
      </button>

      <div className="em-page-header">
        <div className="em-header-content">
          <div className="em-header-icon">
            <HiOutlineDocumentText size={22} />
          </div>
          <div className="em-header-text">
            <h2>{isEditing ? "Edit Exam" : "Create Exam"}</h2>
            <p>
              {isEditing
                ? "Update exam details and subjects"
                : "Create a new exam for your allocated subjects"}
            </p>
          </div>
        </div>
      </div>

      <div className="em-card">
        <div className="em-card-header">
          <div className="em-card-title">
            <HiOutlineDocumentText size={15} />
            Exam Details
          </div>
        </div>
        <div className="em-card-body">
          <form className="em-form" onSubmit={handleSubmit}>
            <div className="em-form-row">
              <div className="em-form-group">
                <label>
                  Exam Name <span className="em-required">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. C Programming Unit Test 1"
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                  disabled={isEditing && existingExam?.Examstatus !== "Draft"}
                />
              </div>
              <div className="em-form-group">
                <label>
                  Exam Type <span className="em-required">*</span>
                </label>
                <select
                  value={examType}
                  onChange={(e) => {
                    setExamType(e.target.value);
                    setSelectedSubjects([]);
                    setSubjectError("");
                  }}
                  disabled={isEditing}
                >
                  <option value="">Select Exam Type</option>
                  {EXAM_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="em-form-row">
              <div className="em-form-group">
                <label>Department</label>
                <input
                  type="text"
                  value={faculty?.department?.deptName || "—"}
                  disabled
                />
                <span className="em-field-hint">
                  Auto-set from your profile
                </span>
              </div>
              <div className="em-form-group">
                <label>
                  Course <span className="em-required">*</span>
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  disabled={isEditing}
                >
                  <option value="">Select Course</option>
                  {availableCourses.map((c) => (
                    <option key={c.documentId} value={c.documentId}>
                      {c.courseName}
                    </option>
                  ))}
                </select>
                {availableCourses.length === 0 && !loadingSubjects && (
                  <span
                    className="em-field-hint"
                    style={{ color: "var(--em-danger)" }}
                  >
                    No courses found for your department
                  </span>
                )}
              </div>
            </div>

            <div className="em-form-row">
              <div className="em-form-group">
                <label>
                  Semester <span className="em-required">*</span>
                </label>
                <select
                  value={semester}
                  onChange={(e) => handleSemesterChange(e.target.value)}
                  disabled={isEditing || !selectedCourse}
                >
                  <option value="">
                    {selectedCourse
                      ? "Select Semester"
                      : "Select course first"}
                  </option>
                  {availableSemesters.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="em-form-group">
                <label>Status</label>
                <select
                  value={examStatus}
                  onChange={(e) => setExamStatus(e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {examType && examType !== "Semester Exam" && (
              <div className="em-form-row">
                <div className="em-form-group">
                  <label>
                    Test Date <span className="em-required">*</span>
                  </label>
                  <input
                    type="date"
                    value={testDate}
                    onChange={(e) => setTestDate(e.target.value)}
                    disabled={
                      isEditing && existingExam?.Examstatus !== "Draft"
                    }
                  />
                </div>
                <div className="em-form-group">
                  <label>
                    Test Time <span className="em-required">*</span>
                  </label>
                  <input
                    type="time"
                    value={testTime}
                    onChange={(e) => setTestTime(e.target.value)}
                    disabled={
                      isEditing && existingExam?.Examstatus !== "Draft"
                    }
                  />
                </div>
              </div>
            )}

            <div className="em-form-group full-width">
              <label>
                Subject Selection <span className="em-required">*</span>
                {examType === "Unit Test " && (
                  <span
                    style={{
                      fontWeight: 400,
                      textTransform: "none",
                      letterSpacing: 0,
                      fontSize: "0.72rem",
                      color: "var(--em-text-muted)",
                      marginLeft: "0.5rem",
                    }}
                  >
                    (Unit Test allows only 1 subject)
                  </span>
                )}
              </label>

              {loadingSubjects ? (
                <div className="em-skeleton">
                  <div
                    className="em-skeleton-row"
                    style={{ height: "120px" }}
                  ></div>
                </div>
              ) : !selectedCourse || !semester ? (
                <div
                  className="em-empty-state"
                  style={{ padding: "2rem", margin: 0 }}
                >
                  <HiOutlineExclamationTriangle
                    size={32}
                    style={{ opacity: 0.3 }}
                  />
                  <h3>Select Course & Semester</h3>
                  <p>
                    {!selectedCourse
                      ? "Please select a course to see available subjects."
                      : "Please select a semester to see available subjects."}
                  </p>
                </div>
              ) : subjectsToShow.length === 0 ? (
                <div
                  className="em-empty-state"
                  style={{ padding: "2rem", margin: 0 }}
                >
                  <HiOutlineExclamationTriangle
                    size={32}
                    style={{ opacity: 0.3 }}
                  />
                  <h3>No Subjects Available</h3>
                  <p>
                    No subjects found for the selected course and semester
                    combination.
                  </p>
                </div>
              ) : (
                <div className="em-subject-list">
                  {subjectsToShow.map((subject) => {
                    const isSelected = selectedSubjects.includes(
                      subject.documentId
                    );
                    const isDisabled =
                      !isSelected && selectedSubjects.length >= maxSubjects;
                    return (
                      <label
                        key={subject.documentId}
                        className={`em-subject-item ${
                          isDisabled ? "disabled" : ""
                        }`}
                        style={{ opacity: isDisabled ? 0.5 : 1 }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={isDisabled}
                          onChange={() =>
                            handleSubjectToggle(subject.documentId)
                          }
                        />
                        <div className="em-subject-item-info">
                          <span className="em-subject-item-name">
                            {subject.subjectName}
                          </span>
                          <span className="em-subject-item-meta">
                            {subject.SubjectCode} &mdash; {subject.semester}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              {subjectError && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    marginTop: "0.5rem",
                  }}
                >
                  <HiOutlineExclamationTriangle
                    size={14}
                    style={{ color: "var(--em-danger)" }}
                  />
                  <span className="em-field-error">{subjectError}</span>
                </div>
              )}

              {selectedSubjects.length > 0 && (
                <span
                  className="em-field-hint"
                  style={{ marginTop: "0.4rem" }}
                >
                  {selectedSubjects.length} subject(s) selected
                </span>
              )}
            </div>

            <div className="em-form-actions">
              <button
                type="button"
                className="em-btn em-btn-ghost"
                onClick={() => navigate("/dashboard/exams")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="em-btn em-btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="em-btn-spinner"></span>{" "}
                    {isEditing ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>
                    <HiOutlineCheckCircle size={16} />
                    {isEditing ? "Update Exam" : "Create Exam"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

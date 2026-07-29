import { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import {
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineArrowPath,
  HiOutlineClipboardDocument,
  HiOutlineBuildingOffice2,
  HiOutlineUserGroup,
  HiOutlineDocumentCheck,
  HiOutlineCalculator,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineArrowLeft,
  HiOutlineArrowUpTray,
  HiOutlineLockClosed,
  HiOutlineInformationCircle,
} from "react-icons/hi2";
import { examApi } from "../../../services/examService";
import {
  showReleaseNotification,
  showReleaseSuccess,
  showReleaseError,
  showNoSelectionWarning,
  showAlreadyReleased,
  ReleaseConfirmModal,
} from "../../StudentPortal/ResultReleaseNotification/ResultReleaseNotification";
import "./ExamManagement.css";

const STEP_META = [
  { num: 1, label: "Select Exam", icon: HiOutlineDocumentCheck },
  { num: 2, label: "Configure Marks", icon: HiOutlineCalculator },
  { num: 3, label: "Enter Marks", icon: HiOutlinePencilSquare },
  { num: 4, label: "Review & Submit", icon: HiOutlineCheckCircle },
];

function calculateGrade(percentage) {
  if (percentage >= 90) return "O";
  if (percentage >= 80) return "A+";
  if (percentage >= 70) return "A";
  if (percentage >= 60) return "B+";
  if (percentage >= 50) return "B";
  if (percentage >= 40) return "C";
  if (percentage >= 35) return "D";
  return "F";
}

function calculateResult(obtained, passing) {
  return obtained >= passing ? "Pass" : "Fail";
}

export default function ResultEntry({ faculty }) {
  const [viewMode, setViewMode] = useState("list");
  const [allResults, setAllResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [viewResult, setViewResult] = useState(null);
  const [allExams, setAllExams] = useState([]);
  const [selectedExamDocId, setSelectedExamDocId] = useState("");
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedSubjectDocId, setSelectedSubjectDocId] = useState("");
  const [totalMarks, setTotalMarks] = useState("");
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showStudentPreview, setShowStudentPreview] = useState(false);
  const [existingResults, setExistingResults] = useState([]);
  const [releaseAfterSubmit, setReleaseAfterSubmit] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const [showReleasePrompt, setShowReleasePrompt] = useState(false);
  const [submittedResultIds, setSubmittedResultIds] = useState([]);
  const [confirmReleaseGroup, setConfirmReleaseGroup] = useState(null);

  const deptDocId = faculty?.department?.documentId;

  const groupedResults = useMemo(() => {
    const map = new Map();
    allResults.forEach((r) => {
      const sr = (r.SubjectResult || [])[0] || {};
      const key = `${r.exam?.documentId || ""}_${sr.subject?.documentId || ""}_${r.Semester || ""}`;
      if (!map.has(key)) {
        map.set(key, {
          examName: r.exam?.examName || "—",
          examType: r.exam?.examTiype || "—",
          subjectName: sr.subject?.subjectName || "—",
          semester: r.Semester || "—",
          isReleased: r.isReleased,
          results: [],
        });
      }
      const group = map.get(key);
      group.results.push(r);
      if (!r.isReleased) group.isReleased = false;
    });
    return Array.from(map.values());
  }, [allResults]);

  const isHod = faculty?.designation?.toLowerCase().trim() === "hod";

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedExamDocId) {
      const exam = allExams.find((e) => e.documentId === selectedExamDocId);
      setSelectedExam(exam || null);
      setSelectedSubjectDocId("");
      setTotalMarks("");
      setMarks({});
      setStudents([]);
      setShowStudentPreview(false);
      setExistingResults([]);
      if (exam) {
        const sem = exam.Semester;
        if (sem) {
          loadStudents(deptDocId, sem);
        }
        loadExistingResults(exam.documentId);
      }
    } else {
      setSelectedExam(null);
      setSelectedSubjectDocId("");
      setTotalMarks("");
      setMarks({});
      setStudents([]);
      setExistingResults([]);
    }
  }, [selectedExamDocId]);

  const facultySubjectDocIds = useMemo(() => {
    const subs = faculty?.subjects || [];
    return new Set(subs.map((s) => s.documentId));
  }, [faculty]);

  const userObj = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; }
  }, []);

  const filteredExams = useMemo(() => {
    return allExams.filter((e) => {
      const inDept = e.course?.department?.documentId === deptDocId || e.department?.documentId === deptDocId;
      if (!inDept) return false;
      const createdByMe = e.users_permissions_user?.documentId === userObj.documentId;
      if (createdByMe) return true;
      const examSubjects = e.subjects || [];
      return examSubjects.some((s) => facultySubjectDocIds.has(s.documentId));
    });
  }, [allExams, deptDocId, facultySubjectDocIds, userObj]);

  const examSubjects = useMemo(() => {
    if (!selectedExam?.subjects) return [];
    return selectedExam.subjects.filter((s) => facultySubjectDocIds.has(s.documentId));
  }, [selectedExam, facultySubjectDocIds]);

  const selectedSubject = useMemo(() => {
    if (!selectedSubjectDocId || !examSubjects.length) return null;
    return examSubjects.find((s) => s.documentId === selectedSubjectDocId) || null;
  }, [selectedSubjectDocId, examSubjects]);

  const passingMarks = useMemo(() => {
    const total = parseFloat(totalMarks);
    if (isNaN(total) || total <= 0) return 0;
    return Math.ceil(total * 0.35);
  }, [totalMarks]);

  const currentStep = useMemo(() => {
    if (!selectedExam) return 1;
    if (!selectedSubjectDocId || !totalMarks) return 2;
    if (students.length === 0) return 3;
    return 4;
  }, [selectedExam, selectedSubjectDocId, totalMarks, students]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const examsRes = await examApi.getExams();
      setAllExams(examsRes?.data || []);
      if (deptDocId) {
        loadPreviousResults();
      }
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadPreviousResults = async () => {
    setLoadingResults(true);
    try {
      const res = await examApi.getResultsByDept(deptDocId);
      setAllResults(res?.data || []);
    } catch {
      setAllResults([]);
    } finally {
      setLoadingResults(false);
    }
  };

  const loadStudents = async (deptId, sem) => {
    setLoadingStudents(true);
    try {
      const res = await examApi.getStudentsByDeptCourseSemester(deptId, sem);
      setStudents(res?.data || []);
    } catch {
      toast.error("Failed to load students");
    } finally {
      setLoadingStudents(false);
    }
  };

  const loadExistingResults = async (examDocId) => {
    try {
      const res = await examApi.getResultsByExam(examDocId);
      setExistingResults(res?.data || []);
    } catch {
      setExistingResults([]);
    }
  };

  const handleMarkChange = (studentDocId, value) => {
    const total = parseFloat(totalMarks);
    const obtained = parseFloat(value);

    if (value === "" || (!isNaN(obtained) && obtained >= 0 && obtained <= total)) {
      setMarks((prev) => {
        const updated = { ...prev, [studentDocId]: value };
        return updated;
      });
    }
  };

  const getStudentResult = (studentDocId) => {
    const obtained = parseFloat(marks[studentDocId]);
    const total = parseFloat(totalMarks);
    if (isNaN(obtained) || isNaN(total) || total <= 0) {
      return { percentage: null, grade: null, result: null };
    }
    const percentage = Math.round((obtained / total) * 100 * 100) / 100;
    const grade = calculateGrade(percentage);
    const result = calculateResult(obtained, passingMarks);
    return { percentage, grade, result };
  };

  const validate = () => {
    if (!selectedExam) {
      toast.error("Please select an exam");
      return false;
    }
    if (!selectedSubjectDocId) {
      toast.error("Please select a subject");
      return false;
    }
    const total = parseFloat(totalMarks);
    if (isNaN(total) || total <= 0) {
      toast.error("Please enter valid total marks");
      return false;
    }
    if (students.length === 0) {
      toast.error("No students found for this exam");
      return false;
    }
    const filledCount = Object.values(marks).filter((v) => v !== "" && v !== undefined).length;
    if (filledCount === 0) {
      toast.error("Please enter marks for at least one student");
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setShowConfirm(true);
  };

  const handleConfirmSubmit = async () => {
    setShowConfirm(false);
    setIsSubmitting(true);

    try {
      const total = parseFloat(totalMarks);
      const filledStudents = students.filter((student) => {
        const val = marks[student.documentId];
        return val !== undefined && val !== "";
      });

      const missingDocIds = [];
      const results = filledStudents.map((student, idx) => {
        const obtained = parseFloat(marks[student.documentId]);
        const percentage = Math.round((obtained / total) * 100 * 100) / 100;
        const grade = calculateGrade(percentage);
        const result = calculateResult(obtained, passingMarks);

        const studentDocId = student.documentId || "";
        const courseDocId = student.course?.documentId || "";
        const deptDocIdVal = deptDocId || "";
        const examDocId = selectedExam?.documentId || "";
        const facultyDocId = faculty?.documentId || "";

        if (!studentDocId) missingDocIds.push(`Row ${idx + 1} (${student.fullName || "Unknown"}): missing student documentId`);
        if (!courseDocId) missingDocIds.push(`Row ${idx + 1} (${student.fullName || "Unknown"}): missing course documentId`);
        if (!deptDocIdVal) missingDocIds.push(`Row ${idx + 1} (${student.fullName || "Unknown"}): missing department documentId`);
        if (!examDocId) missingDocIds.push(`Row ${idx + 1} (${student.fullName || "Unknown"}): missing exam documentId`);
        if (!facultyDocId) missingDocIds.push(`Row ${idx + 1} (${student.fullName || "Unknown"}): missing faculty documentId`);
        if (!selectedSubjectDocId) missingDocIds.push(`Row ${idx + 1} (${student.fullName || "Unknown"}): missing subject documentId`);

        return {
          studentDocumentId: studentDocId,
          examDocumentId: examDocId,
          courseDocumentId: courseDocId,
          departmentDocumentId: deptDocIdVal,
          Semester: selectedExam.Semester,
          isReleased: false,
          approvedBy: false,
          SubjectResult: [
            {
              subjectDocumentId: selectedSubjectDocId,
              facultyDocumentId: facultyDocId,
              totalMarks: total,
              passingmarks: passingMarks,
              obtainedmarks: obtained,
              percentage,
              grade,
              resultResult: result,
            },
          ],
        };
      });

      if (missingDocIds.length > 0) {
        toast.error(
          `Missing required fields:\n${missingDocIds.slice(0, 5).join("\n")}${missingDocIds.length > 5 ? `\n...and ${missingDocIds.length - 5} more` : ""}`,
          { duration: 6000 }
        );
        setIsSubmitting(false);
        return;
      }

      console.log("[ResultEntry] Submitting results payload:", JSON.stringify(results, null, 2));

      const bulkRes = await examApi.bulkCreateResults(results);
      console.log("[ResultEntry] API response:", bulkRes);
      if (bulkRes.error) {
        toast.error(bulkRes.error.message || "Failed to save results");
        setIsSubmitting(false);
        return;
      }

      const createdIds = (bulkRes.data || []).map((r) => r.documentId).filter(Boolean);
      const isUnitOrInternal = selectedExam?.examTiype === "Unit Test " || selectedExam?.examTiype === "Internal";

      toast.success(`${results.length} results submitted successfully!`);

      if (isUnitOrInternal && createdIds.length > 0) {
        setSubmittedResultIds(createdIds);
        setShowReleasePrompt(true);
        setIsSubmitting(false);
        return;
      }

      setViewMode("list");
      loadPreviousResults();
      setSelectedExamDocId("");
      setSelectedExam(null);
      setSelectedSubjectDocId("");
      setTotalMarks("");
      setMarks({});
      setStudents([]);
      setExistingResults([]);
    } catch {
      toast.error("Failed to submit results");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReleaseSubmitted = async () => {
    setReleasing(true);
    try {
      const promises = submittedResultIds.map((id) => examApi.releaseResult(id));
      const results = await Promise.all(promises);
      const errors = results.filter((r) => r.error);
      if (errors.length > 0) {
        const released = submittedResultIds.length - errors.length;
        if (released > 0) {
          showReleaseNotification({
            type: "warning",
            title: "Partial Release",
            message: `${released} of ${submittedResultIds.length} results were released. ${errors.length} failed.`,
          });
        } else {
          showReleaseError(new Error("All results failed to release."));
        }
      } else {
        showReleaseSuccess(submittedResultIds.length);
      }
    } catch (err) {
      showReleaseError(err);
    } finally {
      setReleasing(false);
      setShowReleasePrompt(false);
      setSubmittedResultIds([]);
      setViewMode("list");
      loadPreviousResults();
      setSelectedExamDocId("");
      setSelectedExam(null);
      setSelectedSubjectDocId("");
      setTotalMarks("");
      setMarks({});
      setStudents([]);
      setExistingResults([]);
    }
  };

  const handleSkipRelease = () => {
    setShowReleasePrompt(false);
    setSubmittedResultIds([]);
    setViewMode("list");
    loadPreviousResults();
    setSelectedExamDocId("");
    setSelectedExam(null);
    setSelectedSubjectDocId("");
    setTotalMarks("");
    setMarks({});
    setStudents([]);
    setExistingResults([]);
  };

  const handleReset = () => {
    setSelectedExamDocId("");
    setSelectedExam(null);
    setSelectedSubjectDocId("");
    setTotalMarks("");
    setMarks({});
    setStudents([]);
    setExistingResults([]);
    setShowStudentPreview(false);
  };

  if (loading) {
    return (
      <div className="exam-management">
        <div className="em-skeleton">
          <div className="em-skeleton-header"></div>
          <div className="em-skeleton-stats">
            <div className="em-skeleton-card"></div>
            <div className="em-skeleton-card"></div>
          </div>
          <div className="em-skeleton-rows">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="em-skeleton-row"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="exam-management">
        <div className="em-page-header">
          <div className="em-header-content">
            <div className="em-header-icon">
              <HiOutlineClipboardDocument size={22} />
            </div>
            <div className="em-header-text">
              <h2>Results</h2>
              <p>View previously entered results or create new ones</p>
            </div>
            <div className="em-header-actions">
              <button className="em-btn em-btn-primary" onClick={() => setViewMode("create")}>
                <HiOutlinePlus size={16} />
                Create New
              </button>
            </div>
          </div>
        </div>

        {loadingResults ? (
          <div className="em-card" style={{ textAlign: "center", padding: "2rem" }}>
            <div className="em-btn-spinner" style={{ display: "inline-block" }}></div>
            <p style={{ marginTop: "0.5rem", color: "var(--em-text-muted)", fontSize: "0.85rem" }}>
              Loading results...
            </p>
          </div>
        ) : groupedResults.length === 0 ? (
          <div className="em-empty-state">
            <HiOutlineClipboardDocument size={48} style={{ opacity: 0.2 }} />
            <h3>No Results Yet</h3>
            <p>You haven't entered any results yet. Click 'Create New' to get started.</p>
            <button className="em-btn em-btn-primary" onClick={() => setViewMode("create")} style={{ marginTop: "0.5rem" }}>
              <HiOutlinePlus size={16} />
              Create Your First Result
            </button>
          </div>
        ) : (
          <div className="em-card">
            <div className="em-card-header">
              <div className="em-card-title">
                <HiOutlineClipboardDocument size={15} />
                Previously Entered Results ({groupedResults.length} groups)
              </div>
            </div>
            <div className="em-table-wrapper">
              <table className="em-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Exam</th>
                    <th>Subject</th>
                    <th>Semester</th>
                    <th>Students</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {groupedResults.map((group, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{group.examName}</td>
                      <td>{group.subjectName}</td>
                      <td>{group.semester}</td>
                      <td>{group.results.length}</td>
                      <td>
                        {group.isReleased ? (
                          <span className="em-badge em-badge-success">
                            <HiOutlineCheckCircle size={11} /> Released
                          </span>
                        ) : (
                          <span className="em-badge em-badge-neutral">
                            <HiOutlineLockClosed size={11} /> Pending
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="em-actions-cell">
                          <button
                            className="em-btn em-btn-ghost em-btn-sm"
                            title="View Students"
                            onClick={() => { setViewResult(group); setViewMode("detail"); }}
                          >
                            <HiOutlineEye size={14} /> View
                          </button>
                          {!group.isReleased && !(group.examType === "Semester Exam" && !isHod) && (
                            <button
                              className="em-btn em-btn-success em-btn-sm"
                              title="Release All"
                              onClick={() => setConfirmReleaseGroup(group)}
                            >
                              <HiOutlineArrowUpTray size={13} /> Release All
                            </button>
                          )}
                          {group.examType === "Semester Exam" && !isHod && !group.isReleased && (
                            <span style={{ fontSize: "0.72rem", color: "var(--em-text-muted)", fontStyle: "italic", marginLeft: "0.3rem" }}>
                              HOD only
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <ReleaseConfirmModal
          open={!!confirmReleaseGroup}
          count={confirmReleaseGroup?.results?.length || 0}
          isReleasing={releasing}
          onConfirm={async () => {
            setReleasing(true);
            try {
              const ids = confirmReleaseGroup.results.map((r) => r.documentId);
              const promises = ids.map((id) => examApi.releaseResult(id));
              const results = await Promise.all(promises);
              const errors = results.filter((r) => r.error);
              if (errors.length > 0) {
                const released = ids.length - errors.length;
                if (released > 0) {
                  showReleaseNotification({
                    type: "warning",
                    title: "Partial Release",
                    message: `${released} of ${ids.length} results were released. ${errors.length} failed.`,
                  });
                } else {
                  showReleaseError(new Error("All results failed to release."));
                }
              } else {
                showReleaseSuccess(ids.length);
              }
              loadPreviousResults();
            } catch (err) {
              showReleaseError(err);
            } finally {
              setReleasing(false);
              setConfirmReleaseGroup(null);
            }
          }}
          onCancel={() => setConfirmReleaseGroup(null)}
        />
      </div>
    );
  }

  if (viewMode === "detail" && viewResult) {
    return (
      <div className="exam-management">
        <div className="em-page-header">
          <div className="em-header-content">
            <div className="em-header-icon">
              <HiOutlineClipboardDocument size={22} />
            </div>
            <div className="em-header-text">
              <h2>{viewResult.examName} — {viewResult.subjectName}</h2>
              <p>Semester {viewResult.semester} • {viewResult.results.length} students • {viewResult.isReleased ? "Released" : "Pending"}</p>
            </div>
            <div className="em-header-actions">
              <button className="em-btn em-btn-ghost" onClick={() => { setViewResult(null); setViewMode("list"); loadPreviousResults(); }}>
                <HiOutlineArrowLeft size={16} />
                Back to List
              </button>
            </div>
          </div>
        </div>

        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineUserGroup size={15} />
              Student Results — {viewResult.examName} ({viewResult.subjectName})
            </div>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              {viewResult.isReleased ? (
                <span className="em-badge em-badge-success">
                  <HiOutlineCheckCircle size={11} /> Released
                </span>
              ) : (
                <span className="em-badge em-badge-neutral">
                  <HiOutlineLockClosed size={11} /> Pending
                </span>
              )}
              {!viewResult.isReleased && !(viewResult.examType === "Semester Exam" && !isHod) && (
                <button
                  className="em-btn em-btn-success em-btn-sm"
                  onClick={() => setConfirmReleaseGroup(viewResult)}
                  disabled={releasing}
                >
                  <HiOutlineArrowUpTray size={14} /> Release All
                </button>
              )}
              {viewResult.examType === "Semester Exam" && !isHod && !viewResult.isReleased && (
                <span style={{ fontSize: "0.75rem", color: "var(--em-text-muted)", fontStyle: "italic" }}>
                  Only HOD can release semester results
                </span>
              )}
            </div>
          </div>
          <div className="em-table-wrapper">
            <table className="em-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Application ID</th>
                  <th>Obtained</th>
                  <th>Total</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {viewResult.results.map((r, i) => {
                  const sr = (r.SubjectResult || [])[0] || {};
                  return (
                    <tr key={r.documentId || i}>
                      <td>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{r.student?.fullName || "—"}</td>
                      <td>{r.student?.applicationID || "—"}</td>
                      <td style={{ fontWeight: 700 }}>{sr.obtainedmarks ?? "—"}</td>
                      <td>{sr.totalMarks}</td>
                      <td>{sr.percentage}%</td>
                      <td>
                        <span className={`re-grade-badge re-grade-${sr.grade === "F" ? "fail" : "pass"}`}>
                          {sr.grade}
                        </span>
                      </td>
                      <td>
                        <span className={`em-badge ${sr.resultResult === "Pass" ? "em-badge-success" : "em-badge-danger"}`}>
                          {sr.resultResult}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <ReleaseConfirmModal
          open={!!confirmReleaseGroup}
          count={confirmReleaseGroup?.results?.length || 0}
          isReleasing={releasing}
          onConfirm={async () => {
            setReleasing(true);
            try {
              const ids = confirmReleaseGroup.results.map((r) => r.documentId);
              const promises = ids.map((id) => examApi.releaseResult(id));
              const results = await Promise.all(promises);
              const errors = results.filter((r) => r.error);
              if (errors.length > 0) {
                const released = ids.length - errors.length;
                if (released > 0) {
                  showReleaseNotification({
                    type: "warning",
                    title: "Partial Release",
                    message: `${released} of ${ids.length} results were released. ${errors.length} failed.`,
                  });
                } else {
                  showReleaseError(new Error("All results failed to release."));
                }
              } else {
                showReleaseSuccess(ids.length);
                setViewResult({ ...viewResult, isReleased: true });
                loadPreviousResults();
              }
            } catch (err) {
              showReleaseError(err);
            } finally {
              setReleasing(false);
              setConfirmReleaseGroup(null);
            }
          }}
          onCancel={() => setConfirmReleaseGroup(null)}
        />
      </div>
    );
  }

  return (
    <div className="exam-management">
      <div className="em-page-header">
        <div className="em-header-content">
          <div className="em-header-icon">
            <HiOutlineClipboardDocument size={22} />
          </div>
          <div className="em-header-text">
            <h2>Enter Results</h2>
            <p>Select an exam and subject to enter marks for eligible students</p>
          </div>
          <div className="em-header-actions">
            <button className="em-btn em-btn-ghost" onClick={() => { setViewMode("list"); loadPreviousResults(); handleReset(); }}>
              <HiOutlineArrowLeft size={16} />
              Back to List
            </button>
          </div>
        </div>
      </div>

      <div className="ses-stepper">
        {STEP_META.map((step, idx) => {
          const StepIcon = step.icon;
          const isActive = currentStep === step.num;
          const isCompleted = currentStep > step.num;
          return (
            <div
              key={step.num}
              className={`ses-step ${isActive ? "ses-step-active" : ""} ${isCompleted ? "ses-step-done" : ""}`}
            >
              <div className="ses-step-circle">
                {isCompleted ? (
                  <HiOutlineCheckCircle size={16} />
                ) : (
                  <StepIcon size={16} />
                )}
              </div>
              <span className="ses-step-label">{step.label}</span>
              {idx < STEP_META.length - 1 && <div className="ses-step-connector" />}
            </div>
          );
        })}
      </div>

      <div className="em-card ses-card-highlight">
        <div className="em-card-header">
          <div className="em-card-title">
            <HiOutlineDocumentCheck size={15} />
            Step 1 &mdash; Select Exam
          </div>
          {selectedExam && (
            <button type="button" className="em-btn em-btn-ghost em-btn-sm" onClick={handleReset}>
              <HiOutlineArrowPath size={14} />
              Change Exam
            </button>
          )}
        </div>
        <div className="em-card-body">
          <div className="em-form">
            <div className="em-form-row">
              <div className="em-form-group">
                <label>
                  Department <span className="em-required">*</span>
                </label>
                <input type="text" value={faculty?.department?.deptName || "—"} disabled />
                <span className="em-field-hint">Auto-set from your profile</span>
              </div>
              <div className="em-form-group">
                <label>
                  Exam <span className="em-required">*</span>
                </label>
                <select
                  value={selectedExamDocId}
                  onChange={(e) => setSelectedExamDocId(e.target.value)}
                  disabled={!!selectedExam}
                >
                  <option value="">
                    {filteredExams.length === 0 ? "No exams found" : "Select Exam"}
                  </option>
                  {filteredExams.map((exam) => (
                    <option key={exam.documentId} value={exam.documentId}>
                      {exam.examName} — {exam.course?.courseName || "—"} ({exam.Semester || "—"})
                    </option>
                  ))}
                </select>
                <span className="em-field-hint">
                  {filteredExams.length} exam{filteredExams.length !== 1 ? "s" : ""} available
                </span>
              </div>
            </div>

            {selectedExam && (
              <div className="ses-exam-detail-card">
                <div className="ses-exam-detail-header">
                  <div className="ses-exam-detail-icon">
                    <HiOutlineAcademicCap size={20} />
                  </div>
                  <div className="ses-exam-detail-title">
                    <h4>{selectedExam.examName}</h4>
                    <span className={`ses-status-pill ses-status-${(selectedExam.Examstatus || "draft").toLowerCase()}`}>
                      {selectedExam.Examstatus || "Draft"}
                    </span>
                  </div>
                </div>
                <div className="ses-exam-detail-grid">
                  <div className="ses-exam-detail-item">
                    <HiOutlineBuildingOffice2 size={14} />
                    <div>
                      <span className="ses-detail-label">Department</span>
                      <span className="ses-detail-value">{selectedExam.course?.department?.deptName || faculty?.department?.deptName || "—"}</span>
                    </div>
                  </div>
                  <div className="ses-exam-detail-item">
                    <HiOutlineBookOpen size={14} />
                    <div>
                      <span className="ses-detail-label">Course</span>
                      <span className="ses-detail-value">{selectedExam.course?.courseName || "—"}</span>
                    </div>
                  </div>
                  <div className="ses-exam-detail-item">
                    <HiOutlineAcademicCap size={14} />
                    <div>
                      <span className="ses-detail-label">Semester</span>
                      <span className="ses-detail-value">{selectedExam.Semester || "—"}</span>
                    </div>
                  </div>
                  <div className="ses-exam-detail-item">
                    <HiOutlineClipboardDocument size={14} />
                    <div>
                      <span className="ses-detail-label">{isHod ? "Total Subjects" : "Your Subjects"}</span>
                      <span className="ses-detail-value">{examSubjects.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedExam && examSubjects.length > 0 && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineCalculator size={15} />
              Step 2 &mdash; Configure Marks
            </div>
          </div>
          <div className="em-card-body">
            <div className="em-form">
              <div className="em-form-row">
                <div className="em-form-group">
                  <label>
                    Subject <span className="em-required">*</span>
                  </label>
                  <select
                    value={selectedSubjectDocId}
                    onChange={(e) => {
                      setSelectedSubjectDocId(e.target.value);
                      setMarks({});
                    }}
                  >
                    <option value="">Select Subject</option>
                    {examSubjects.map((subj) => (
                      <option key={subj.documentId} value={subj.documentId}>
                        {subj.subjectName} ({subj.SubjectCode || "—"})
                      </option>
                    ))}
                  </select>
                  {!isHod && (
                    <span className="em-field-hint">Showing only your assigned subjects</span>
                  )}
                </div>
                <div className="em-form-group">
                  <label>
                    Total Marks <span className="em-required">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    placeholder="e.g. 100"
                    value={totalMarks}
                    onChange={(e) => {
                      setTotalMarks(e.target.value);
                      setMarks({});
                    }}
                  />
                  <span className="em-field-hint">Applied to all students</span>
                </div>
              </div>
              {selectedSubject && totalMarks && (
                <div className="re-marks-config">
                  <div className="re-config-item">
                    <span className="re-config-label">Total Marks</span>
                    <span className="re-config-value">{totalMarks}</span>
                  </div>
                  <div className="re-config-item">
                    <span className="re-config-label">Passing Marks (35%)</span>
                    <span className="re-config-value re-passing">{passingMarks}</span>
                  </div>
                  <div className="re-config-item">
                    <span className="re-config-label">Subject</span>
                    <span className="re-config-value">{selectedSubject.subjectName}</span>
                  </div>
                  <div className="re-config-item">
                    <span className="re-config-label">Students</span>
                    <span className="re-config-value">{students.length}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedExam && selectedSubjectDocId && totalMarks && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineUserGroup size={15} />
              Step 3 &mdash; Enter Marks
              {students.length > 0 && (
                <span className="ses-student-count">{students.length} students</span>
              )}
            </div>
            {students.length > 0 && (
              <button
                type="button"
                className="em-btn em-btn-ghost em-btn-sm"
                onClick={() => setShowStudentPreview(!showStudentPreview)}
              >
                {showStudentPreview ? <HiOutlineEyeSlash size={14} /> : <HiOutlineEye size={14} />}
                {showStudentPreview ? "Hide" : "Show"} Students
              </button>
            )}
          </div>

          {loadingStudents && (
            <div className="em-card-body" style={{ textAlign: "center", padding: "1.5rem" }}>
              <div className="em-btn-spinner" style={{ display: "inline-block" }}></div>
              <p style={{ marginTop: "0.5rem", color: "var(--em-text-muted)", fontSize: "0.85rem" }}>
                Loading students...
              </p>
            </div>
          )}

          {!loadingStudents && students.length === 0 && selectedExam && (
            <div className="em-card-body" style={{ textAlign: "center", padding: "2rem" }}>
              <HiOutlineUserGroup size={32} style={{ opacity: 0.2, marginBottom: "0.5rem" }} />
              <p style={{ color: "var(--em-text-muted)", fontSize: "0.85rem", margin: 0 }}>
                No students found for this exam
              </p>
            </div>
          )}

          {showStudentPreview && students.length > 0 && (
            <div className="em-table-wrapper">
              <table className="em-table re-marks-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student Name</th>
                    <th>Application ID</th>
                    <th>Total Marks</th>
                    <th>Passing Marks</th>
                    <th>Obtained Marks</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, idx) => {
                    const { percentage, grade, result } = getStudentResult(student.documentId);
                    const obtained = marks[student.documentId];
                    const hasExisting = existingResults.some(
                      (r) => r.student?.documentId === student.documentId
                    );
                    return (
                      <tr key={student.documentId} className={hasExisting ? "re-row-existing" : ""}>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>
                          {student.fullName}
                          {hasExisting && (
                            <span className="re-existing-badge">Updated</span>
                          )}
                        </td>
                        <td>
                          <span className="em-subject-tag">{student.applicationID}</span>
                        </td>
                        <td style={{ fontWeight: 600 }}>{totalMarks}</td>
                        <td style={{ fontWeight: 600, color: "var(--em-danger)" }}>{passingMarks}</td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max={totalMarks}
                            className="re-mark-input"
                            placeholder="0"
                            value={obtained !== undefined ? obtained : ""}
                            onChange={(e) => handleMarkChange(student.documentId, e.target.value)}
                          />
                        </td>
                        <td style={{ fontWeight: 600 }}>
                          {percentage !== null ? `${percentage}%` : "—"}
                        </td>
                        <td>
                          {grade ? (
                            <span className={`re-grade-badge re-grade-${grade === "F" ? "fail" : "pass"}`}>
                              {grade}
                            </span>
                          ) : "—"}
                        </td>
                        <td>
                          {result ? (
                            <span className={`em-badge ${result === "Pass" ? "em-badge-success" : "em-badge-danger"}`}>
                              {result}
                            </span>
                          ) : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {selectedExam && selectedSubjectDocId && totalMarks && students.length > 0 && !loadingStudents && (
        <div className="ses-actions">
          <button className="em-btn em-btn-ghost" onClick={handleReset} disabled={isSubmitting}>
            <HiOutlineArrowPath size={16} />
            Reset
          </button>
          <button className="em-btn em-btn-primary ses-btn-generate" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span className="em-btn-spinner"></span> Submitting...
              </>
            ) : (
              <>
                <HiOutlineCheckCircle size={16} />
                Submit Results
              </>
            )}
          </button>
        </div>
      )}

      {showConfirm && (
        <div className="em-modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="em-modal" onClick={(e) => e.stopPropagation()}>
            <div className="em-modal-header">
              <div className="em-modal-icon em-icon-warning">
                <HiOutlineExclamationTriangle size={20} />
              </div>
              <h3>Confirm Result Submission</h3>
            </div>
            <div className="em-modal-body">
              <p>
                This will submit results for <strong>{Object.keys(marks).filter((k) => marks[k] !== "" && marks[k] !== undefined).length} students</strong> for{" "}
                <strong>{selectedSubject?.subjectName}</strong> in <strong>{selectedExam?.examName}</strong>.
              </p>
              <ul className="ses-confirm-details">
                <li>
                  <HiOutlineBuildingOffice2 size={14} />
                  <div>
                    <span className="ses-confirm-label">Department</span>
                    <span className="ses-confirm-value">{faculty?.department?.deptName || "—"}</span>
                  </div>
                </li>
                <li>
                  <HiOutlineBookOpen size={14} />
                  <div>
                    <span className="ses-confirm-label">Subject</span>
                    <span className="ses-confirm-value">{selectedSubject?.subjectName || "—"}</span>
                  </div>
                </li>
                <li>
                  <HiOutlineCalculator size={14} />
                  <div>
                    <span className="ses-confirm-label">Total / Passing</span>
                    <span className="ses-confirm-value">{totalMarks} / {passingMarks}</span>
                  </div>
                </li>
              </ul>
            </div>
            <div className="em-modal-footer">
              <button className="em-btn em-btn-ghost" onClick={() => setShowConfirm(false)}>
                Cancel
              </button>
              <button className="em-btn em-btn-primary" onClick={handleConfirmSubmit} disabled={isSubmitting}>
                <HiOutlineCheckCircle size={16} />
                Confirm & Submit
              </button>
            </div>
          </div>
        </div>
      )}
      {showReleasePrompt && (
        <div className="em-modal-overlay" onClick={() => {}}>
          <div className="em-modal" onClick={(e) => e.stopPropagation()}>
            <div className="em-modal-header">
              <div className="em-modal-icon em-icon-success">
                <HiOutlineCheckCircle size={20} />
              </div>
              <h3>Release Results?</h3>
            </div>
            <div className="em-modal-body">
              <p>
                Results for <strong>{submittedResultIds.length} students</strong> have been submitted.
              </p>
              <p style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "var(--em-text-secondary)" }}>
                Would you like to release them now so students can view their results?
              </p>
            </div>
            <div className="em-modal-footer">
              <button className="em-btn em-btn-ghost" onClick={handleSkipRelease}>
                Release Later
              </button>
              <button className="em-btn em-btn-success" onClick={handleReleaseSubmitted} disabled={releasing}>
                {releasing ? <><span className="em-btn-spinner"></span> Releasing...</> : <><HiOutlineArrowUpTray size={14} /> Release Now</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

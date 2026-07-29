import { useState, useEffect, useMemo } from "react";
import {
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineArrowPath,
  HiOutlineClipboardDocument,
  HiOutlineBuildingOffice2,
  HiOutlineCheckBadge,
  HiOutlineClock,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineDocumentCheck,
} from "react-icons/hi2";
import { examApi } from "../../../services/examService";
import {
  showReleaseNotification,
  showReleaseSuccess,
  showReleaseError,
  ReleaseConfirmModal,
} from "../../StudentPortal/ResultReleaseNotification/ResultReleaseNotification";
import "./ExamManagement.css";

export default function ResultRelease({ faculty }) {
  const [allExams, setAllExams] = useState([]);
  const [selectedExamDocId, setSelectedExamDocId] = useState("");
  const [selectedExam, setSelectedExam] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);
  const [isReleasing, setIsReleasing] = useState(false);
  const [showReleaseConfirm, setShowReleaseConfirm] = useState(false);
  const [showStudentPreview, setShowStudentPreview] = useState(false);

  const deptDocId = faculty?.department?.documentId;

  const facultySubjectDocIds = useMemo(() => {
    const subs = faculty?.subjects || [];
    return new Set(subs.map((s) => s.documentId));
  }, [faculty]);

  const userObj = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedExamDocId) {
      const exam = allExams.find((e) => e.documentId === selectedExamDocId);
      setSelectedExam(exam || null);
      setResults([]);
      setShowStudentPreview(false);
      if (exam) {
        loadResults(exam.documentId);
      }
    } else {
      setSelectedExam(null);
      setResults([]);
    }
  }, [selectedExamDocId]);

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
    return selectedExam.subjects;
  }, [selectedExam]);

  const subjectStatus = useMemo(() => {
    if (!examSubjects.length) return [];
    return examSubjects.map((subject) => {
      const subjectResults = results.filter((r) => {
        const sr = r.SubjectResult || [];
        return sr.some((s) => s.subject?.documentId === subject.documentId);
      });
      const enteredCount = subjectResults.length;
      const releasedCount = subjectResults.filter((r) => r.isReleased).length;
      const allReleased = enteredCount > 0 && enteredCount === releasedCount;
      return {
        subject,
        enteredCount,
        releasedCount,
        allEntered: enteredCount > 0,
        allReleased,
        totalStudents: results.length,
      };
    });
  }, [examSubjects, results]);

  const allSubjectsEntered = subjectStatus.every((s) => s.allEntered);
  const allSubjectsReleased = subjectStatus.every((s) => s.allReleased);
  const unreleasedResults = results.filter((r) => !r.isReleased);
  const releasedResults = results.filter((r) => r.isReleased);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const examsRes = await examApi.getExamsByType("Semester Exam");
      setAllExams(examsRes?.data || []);
    } catch {
      showReleaseNotification({ type: "error", title: "Failed to Load Data", message: "Could not load semester exams. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const loadResults = async (examDocId) => {
    setLoadingResults(true);
    try {
      const res = await examApi.getResultsByExam(examDocId);
      setResults(res?.data || []);
    } catch {
      showReleaseNotification({ type: "error", title: "Failed to Load Results", message: "Could not load student results. Please try again." });
    } finally {
      setLoadingResults(false);
    }
  };

  const handleRelease = () => {
    if (!allSubjectsEntered) {
      showReleaseNotification({ type: "error", title: "Marks Entry Incomplete", message: "All subjects must have marks entered before releasing." });
      return;
    }
    if (unreleasedResults.length === 0) {
      showReleaseNotification({ type: "info", title: "Results Already Released", message: "All results are already available to the students." });
      return;
    }
    setShowReleaseConfirm(true);
  };

  const handleConfirmRelease = async () => {
    setIsReleasing(true);
    try {
      const ids = unreleasedResults.map((r) => r.documentId);
      const res = await examApi.bulkReleaseResults(ids);
      if (res.error) {
        showReleaseError(res.error);
        setIsReleasing(false);
        return;
      }
      showReleaseSuccess(ids.length);
      setShowReleaseConfirm(false);
      loadResults(selectedExam.documentId);
    } catch (err) {
      showReleaseError(err);
    } finally {
      setIsReleasing(false);
    }
  };

  const handleReset = () => {
    setSelectedExamDocId("");
    setSelectedExam(null);
    setResults([]);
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

  return (
    <div className="exam-management">
      <div className="em-page-header">
        <div className="em-header-content">
          <div className="em-header-icon">
            <HiOutlineCheckBadge size={22} />
          </div>
          <div className="em-header-text">
            <h2>Release Semester Results</h2>
            <p>Select an exam to review mark entry status and release results to students</p>
          </div>
        </div>
      </div>

      <div className="em-card ses-card-highlight">
        <div className="em-card-header">
          <div className="em-card-title">
            <HiOutlineDocumentCheck size={15} />
            Select Semester Exam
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
                  {filteredExams.length} semester exam{filteredExams.length !== 1 ? "s" : ""} available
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
                      <span className="ses-detail-label">Total Results</span>
                      <span className="ses-detail-value">{results.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedExam && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineBookOpen size={15} />
              Subject Mark Entry Status
              {subjectStatus.length > 0 && (
                <span className="ses-student-count">{subjectStatus.filter((s) => s.allEntered).length}/{subjectStatus.length} entered</span>
              )}
            </div>
          </div>
          <div className="em-card-body">
            {loadingResults ? (
              <div style={{ textAlign: "center", padding: "1.5rem" }}>
                <div className="em-btn-spinner" style={{ display: "inline-block" }}></div>
                <p style={{ marginTop: "0.5rem", color: "var(--em-text-muted)", fontSize: "0.85rem" }}>
                  Loading results...
                </p>
              </div>
            ) : subjectStatus.length === 0 ? (
              <div style={{ textAlign: "center", padding: "2rem" }}>
                <HiOutlineBookOpen size={32} style={{ opacity: 0.2, marginBottom: "0.5rem" }} />
                <p style={{ color: "var(--em-text-muted)", fontSize: "0.85rem", margin: 0 }}>
                  No subjects found for this exam
                </p>
              </div>
            ) : (
              <>
                <div className="re-status-summary">
                  <div className="re-status-item re-status-all-entered">
                    <HiOutlineCheckCircle size={16} />
                    <span><strong>{subjectStatus.filter((s) => s.allEntered).length}</strong> of {subjectStatus.length} subjects entered</span>
                  </div>
                  <div className="re-status-item re-status-all-released">
                    <HiOutlineCheckBadge size={16} />
                    <span><strong>{subjectStatus.filter((s) => s.allReleased).length}</strong> of {subjectStatus.length} subjects released</span>
                  </div>
                  <div className="re-status-item re-status-pending">
                    <HiOutlineClock size={16} />
                    <span><strong>{subjectStatus.filter((s) => !s.allEntered).length}</strong> subjects pending</span>
                  </div>
                </div>

                {results.length === 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1rem", background: "var(--em-warning-bg)", border: "1px solid var(--em-warning-border)", borderRadius: "var(--em-radius-sm)", marginBottom: "1rem", fontSize: "0.85rem", color: "var(--em-warning)" }}>
                    <HiOutlineExclamationTriangle size={16} />
                    <span>No results have been created for this exam yet. Faculty must enter marks first.</span>
                  </div>
                )}

                <div className="em-table-wrapper">
                  <table className="em-table re-status-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Subject</th>
                        <th>Subject Code</th>
                        <th>Entered</th>
                        <th>Pending</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjectStatus.map((s, idx) => (
                        <tr key={s.subject.documentId}>
                          <td>{idx + 1}</td>
                          <td style={{ fontWeight: 600 }}>{s.subject.subjectName || "—"}</td>
                          <td>
                            <span className="em-subject-tag">{s.subject.SubjectCode || "—"}</span>
                          </td>
                          <td>
                            <span className="re-count re-count-entered">{s.enteredCount}</span>
                          </td>
                          <td>
                            <span className={`re-count ${s.totalStudents - s.enteredCount > 0 ? "re-count-pending" : "re-count-done"}`}>
                              {s.totalStudents - s.enteredCount}
                            </span>
                          </td>
                          <td>
                            {s.allReleased ? (
                              <span className="em-badge em-badge-success">
                                <HiOutlineCheckCircle size={11} /> Released
                              </span>
                            ) : s.allEntered ? (
                              <span className="em-badge em-badge-warning">
                                <HiOutlineClock size={11} /> Entered
                              </span>
                            ) : (
                              <span className="em-badge em-badge-danger">
                                <HiOutlineExclamationTriangle size={11} /> Pending
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {selectedExam && !loadingResults && results.length > 0 && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineEye size={15} />
              Student Results Overview
              <span className="ses-student-count">{results.length} students</span>
            </div>
            <button
              type="button"
              className="em-btn em-btn-ghost em-btn-sm"
              onClick={() => setShowStudentPreview(!showStudentPreview)}
            >
              {showStudentPreview ? <HiOutlineEyeSlash size={14} /> : <HiOutlineEye size={14} />}
              {showStudentPreview ? "Hide" : "Show"} Students
            </button>
          </div>

          {showStudentPreview && (
            <div className="em-table-wrapper">
              <table className="em-table re-marks-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student Name</th>
                    <th>Application ID</th>
                    <th>Subjects Entered</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result, idx) => {
                    const enteredSubjects = (result.SubjectResult || []).length;
                    const isReleased = result.isReleased;
                    return (
                      <tr key={result.documentId}>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>{result.student?.fullName || "—"}</td>
                        <td>
                          <span className="em-subject-tag">{result.student?.applicationID || "—"}</span>
                        </td>
                        <td>
                          <span className="re-count re-count-entered">{enteredSubjects} / {examSubjects.length}</span>
                        </td>
                        <td>
                          {isReleased ? (
                            <span className="em-badge em-badge-success">
                              <HiOutlineCheckCircle size={11} /> Released
                            </span>
                          ) : (
                            <span className="em-badge em-badge-warning">
                              <HiOutlineClock size={11} /> Pending
                            </span>
                          )}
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

      {selectedExam && !loadingResults && (
        <div className="em-card">
          <div className="em-card-body">
            {!allSubjectsEntered && subjectStatus.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1rem", background: "var(--em-warning-bg)", border: "1px solid var(--em-warning-border)", borderRadius: "var(--em-radius-sm)", marginBottom: "1rem", fontSize: "0.85rem", color: "var(--em-warning)" }}>
                <HiOutlineExclamationTriangle size={16} />
                <span>
                  <strong>{subjectStatus.filter((s) => !s.allEntered).length}</strong> subject(s) still pending mark entry. All subjects must have marks entered before results can be released.
                </span>
              </div>
            )}
            {allSubjectsEntered && unreleasedResults.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1rem", background: "var(--em-success-bg)", border: "1px solid var(--em-success-border)", borderRadius: "var(--em-radius-sm)", marginBottom: "1rem", fontSize: "0.85rem", color: "var(--em-success)" }}>
                <HiOutlineCheckCircle size={16} />
                <span>All subjects have marks entered. Ready to release <strong>{unreleasedResults.length}</strong> results.</span>
              </div>
            )}
            {allSubjectsReleased && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1rem", background: "var(--em-success-bg)", border: "1px solid var(--em-success-border)", borderRadius: "var(--em-radius-sm)", fontSize: "0.85rem", color: "var(--em-success)" }}>
                <HiOutlineCheckCircle size={16} />
                <span>All results have been released. Students can now view their results.</span>
              </div>
            )}
            <div className="ses-actions" style={{ paddingTop: unreleasedResults.length > 0 || allSubjectsEntered ? "0" : "0", marginTop: "0" }}>
              <button className="em-btn em-btn-ghost" onClick={handleReset} disabled={isReleasing}>
                <HiOutlineArrowPath size={16} />
                Reset
              </button>
              <button
                className="em-btn em-btn-primary ses-btn-generate"
                onClick={handleRelease}
                disabled={isReleasing || !allSubjectsEntered || unreleasedResults.length === 0}
              >
                {isReleasing ? (
                  <>
                    <span className="em-btn-spinner"></span> Releasing...
                  </>
                ) : (
                  <>
                    <HiOutlineCheckBadge size={16} />
                    Release {unreleasedResults.length} Results
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <ReleaseConfirmModal
        open={showReleaseConfirm}
        count={unreleasedResults.length}
        isReleasing={isReleasing}
        onConfirm={handleConfirmRelease}
        onCancel={() => setShowReleaseConfirm(false)}
      />
    </div>
  );
}

import { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import {
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineCalendarDays,
  HiOutlineUserGroup,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineArrowPath,
  HiOutlineDocumentCheck,
  HiOutlineClipboardDocument,
  HiOutlineBuildingOffice2,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineClock,
  HiOutlineMapPin,
  HiOutlineCheckBadge,
} from "react-icons/hi2";
import { examApi } from "../../../services/examService";
import config from "../../../config";
import HallTicketSubject from "./HallTicketSubject";
import "./ExamManagement.css";

function generateHallTicketNo(idx, exam) {
  const prefix = exam?.examName?.slice(0, 3).toUpperCase() || "EXM";
  const num = String(idx + 1).padStart(3, "0");
  return `${prefix}-${num}`;
}

function generateSeatNumber(idx) {
  return String(10000 + idx).slice(-5);
}

const HALL_TICKET_STATUSES = ["Draft", "published"];

const STEP_META = [
  { num: 1, label: "Select Exam", icon: HiOutlineDocumentCheck },
  { num: 2, label: "Schedule Subjects", icon: HiOutlineCalendarDays },
  { num: 3, label: "Hall Ticket Info", icon: HiOutlineClipboardDocument },
  { num: 4, label: "Review & Generate", icon: HiOutlineCheckCircle },
];

export default function SemesterExamScheduler({ faculty }) {
  const [allSemesterExams, setAllSemesterExams] = useState([]);
  const [selectedExamDocId, setSelectedExamDocId] = useState("");
  const [selectedExam, setSelectedExam] = useState(null);
  const [subjectSchedules, setSubjectSchedules] = useState({});
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showStudentPreview, setShowStudentPreview] = useState(false);
  const [results, setResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [showReleaseConfirm, setShowReleaseConfirm] = useState(false);
  const [isReleasing, setIsReleasing] = useState(false);
  const [showReleasePanel, setShowReleasePanel] = useState(false);

  const [examCenter, setExamCenter] = useState("");
  const [hallticketStatus, setHallticketStatus] = useState("Draft");
  const [generatedDate] = useState(() => new Date().toISOString().split("T")[0]);

  const [existingHallTickets, setExistingHallTickets] = useState({});
  const [loadingHallTickets, setLoadingHallTickets] = useState(false);
  const [releasingHallTickets, setReleasingHallTickets] = useState(null);

  const deptDocId = faculty?.department?.documentId;

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedExamDocId) {
      const exam = allSemesterExams.find((e) => e.documentId === selectedExamDocId);
      setSelectedExam(exam || null);
      setSubjectSchedules({});
      setStudents([]);
      setResults([]);
      setShowStudentPreview(false);
      setShowReleasePanel(false);
      if (exam) {
        setExamCenter(`Aurora College of Engineering - ${faculty?.department?.deptName || ""}`);
        const sem = exam.Semester;
        if (sem) {
          loadStudents(deptDocId, sem);
        }
        loadResults(exam.documentId);
      }
    } else {
      setSelectedExam(null);
      setSubjectSchedules({});
      setStudents([]);
      setResults([]);
    }
  }, [selectedExamDocId]);

  const examSubjects = useMemo(() => {
    if (!selectedExam?.subjects) return [];
    return selectedExam.subjects;
  }, [selectedExam]);

  const filteredExams = useMemo(() => {
    if (!deptDocId) return allSemesterExams;
    return allSemesterExams.filter(
      (e) => e.course?.department?.documentId === deptDocId || e.department?.documentId === deptDocId
    );
  }, [allSemesterExams, deptDocId]);

  const availableExams = useMemo(() => {
    return filteredExams.filter(
      (e) => !existingHallTickets[e.documentId]
    );
  }, [filteredExams, existingHallTickets]);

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

  const allSubjectsEntered = subjectStatus.length > 0 && subjectStatus.every((s) => s.allEntered);
  const unreleasedResults = results.filter((r) => !r.isReleased);
  const releasedResults = results.filter((r) => r.isReleased);

  const currentStep = useMemo(() => {
    if (!selectedExam) return 1;
    const allFilled = examSubjects.every((s) => {
      const sch = subjectSchedules[s.documentId];
      return sch && sch.examDate && sch.ExamTime && sch.ExamRoom?.trim();
    });
    if (!allFilled) return 2;
    if (!examCenter.trim()) return 3;
    return 4;
  }, [selectedExam, subjectSchedules, examCenter, examSubjects]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const examsRes = await examApi.getExamsByType("Semester Exam");
      const exams = examsRes?.data || [];
      setAllSemesterExams(exams);

      loadExistingHallTickets(exams);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadExistingHallTickets = async (exams) => {
    setLoadingHallTickets(true);
    try {
      const ticketsMap = {};
      const results = await Promise.allSettled(
        exams.map((exam) =>
          examApi.getHallTicketsByExam(exam.documentId)
        )
      );
      exams.forEach((exam, idx) => {
        const res = results[idx];
        if (res.status === "fulfilled" && res.value?.data?.length > 0) {
          ticketsMap[exam.documentId] = res.value.data;
        }
      });
      setExistingHallTickets(ticketsMap);
    } catch {
    } finally {
      setLoadingHallTickets(false);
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

  const loadResults = async (examDocId) => {
    setLoadingResults(true);
    try {
      const res = await examApi.getResultsByExam(examDocId);
      setResults(res?.data || []);
    } catch {
      toast.error("Failed to load results");
    } finally {
      setLoadingResults(false);
    }
  };

  const handleReleaseResults = () => {
    if (!allSubjectsEntered) {
      toast.error("All subjects must have marks entered before releasing");
      return;
    }
    if (unreleasedResults.length === 0) {
      toast.error("No unreleased results to release");
      return;
    }
    setShowReleaseConfirm(true);
  };

  const handleConfirmRelease = async () => {
    setShowReleaseConfirm(false);
    setIsReleasing(true);
    try {
      const ids = unreleasedResults.map((r) => r.documentId);
      const res = await examApi.bulkReleaseResults(ids);
      if (res.error) {
        toast.error(res.error.message || "Failed to release results");
        setIsReleasing(false);
        return;
      }
      toast.success(`${ids.length} results released successfully! Students can now view their results.`);
      loadResults(selectedExam.documentId);
    } catch {
      toast.error("Failed to release results");
    } finally {
      setIsReleasing(false);
    }
  };

  const handleScheduleChange = (subjectDocId, schedule) => {
    setSubjectSchedules((prev) => ({ ...prev, [subjectDocId]: schedule }));
  };

  const validate = () => {
    if (!selectedExam) {
      toast.error("Please select a semester exam");
      return false;
    }
    if (examSubjects.length === 0) {
      toast.error("This exam has no subjects assigned");
      return false;
    }
    if (!examCenter.trim()) {
      toast.error("Exam center is required");
      return false;
    }

    for (const subject of examSubjects) {
      const schedule = subjectSchedules[subject.documentId];
      if (!schedule) {
        toast.error(`Please fill schedule for "${subject.subjectName || "Unknown"}"`);
        return false;
      }
      if (!schedule.examDate) {
        toast.error(`Date is required for "${subject.subjectName || "Unknown"}"`);
        return false;
      }
      if (!schedule.ExamTime) {
        toast.error(`Time is required for "${subject.subjectName || "Unknown"}"`);
        return false;
      }
      if (!schedule.ExamRoom?.trim()) {
        toast.error(`Room is required for "${subject.subjectName || "Unknown"}"`);
        return false;
      }
    }

    if (students.length === 0) {
      toast.error("No students found for this exam's department, course, and semester");
      return false;
    }

    return true;
  };

  const handleGenerate = async () => {
    if (!validate()) return;
    setShowConfirm(true);
  };

  const handleConfirmGenerate = async () => {
    setShowConfirm(false);
    setIsSubmitting(true);

    try {
      const hallTickets = students.map((student, idx) => {
        const subjectEntries = examSubjects.map((subject) => {
          const schedule = subjectSchedules[subject.documentId] || {};
          return {
            subjectDocumentId: subject.documentId,
            subjectName: subject.subjectName || "",
            SubjectCode: subject.SubjectCode || "",
            examDate: schedule.examDate || "",
            ExamTime: schedule.ExamTime ? `${schedule.ExamTime}:00.000` : "",
            ExamRoom: schedule.ExamRoom || "",
            ExamDay: schedule.ExamDay || "",
          };
        });

        const photoUrl = student.studentPhoto?.url
          ? `${config.BASE_URL}${student.studentPhoto.url}`
          : null;

        return {
          studentDocumentId: student.documentId,
          examDocumentId: selectedExam.documentId,
          hallTicketNo: generateHallTicketNo(idx, selectedExam),
          SeatNumber: generateSeatNumber(idx),
          ExamCenter: examCenter.trim(),
          HallticketStatus: hallticketStatus,
          generatedDate: generatedDate,
          studnetPhoto: photoUrl,
          HallticketSubjects: subjectEntries,
        };
      });

      const bulkRes = await examApi.bulkCreateHallTickets(hallTickets);
      if (bulkRes.error) {
        toast.error(bulkRes.error.message || "Failed to generate hall tickets");
        setIsSubmitting(false);
        return;
      }

      toast.success(`${hallTickets.length} hall tickets generated successfully!`);
      setSelectedExamDocId("");
      setSelectedExam(null);
      setSubjectSchedules({});
      setStudents([]);
      setExamCenter(`Aurora College of Engineering - ${faculty?.department?.deptName || ""}`);
      setHallticketStatus("Draft");
      loadExistingHallTickets(allSemesterExams);
    } catch {
      toast.error("Failed to generate hall tickets");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReleaseHallTickets = async (examDocId) => {
    const tickets = existingHallTickets[examDocId];
    if (!tickets || tickets.length === 0) return;
    setReleasingHallTickets(examDocId);
    try {
      const updates = tickets.map((t) => ({
        documentId: t.documentId,
        HallticketStatus: "published",
      }));
      const res = await examApi.bulkUpdateHallTickets(updates);
      if (res.error) {
        toast.error(res.error.message || "Failed to release hall tickets");
        return;
      }
      toast.success(`${tickets.length} hall tickets released successfully!`);
      loadExistingHallTickets(allSemesterExams);
    } catch {
      toast.error("Failed to release hall tickets");
    } finally {
      setReleasingHallTickets(null);
    }
  };

  const handleReset = () => {
    setSelectedExamDocId("");
    setSelectedExam(null);
    setSubjectSchedules({});
    setStudents([]);
    setResults([]);
    setExamCenter(`Aurora College of Engineering - ${faculty?.department?.deptName || ""}`);
    setHallticketStatus("Draft");
    setShowStudentPreview(false);
    setShowReleasePanel(false);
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
      {/* Header */}
      <div className="em-page-header">
        <div className="em-header-content">
          <div className="em-header-icon">
            <HiOutlineDocumentCheck size={22} />
          </div>
          <div className="em-header-text">
            <h2>Hall Ticket Generator</h2>
            <p>Select a semester exam to automatically load details and generate hall tickets for eligible students</p>
          </div>
        </div>
      </div>

      {/* Existing Hall Tickets */}
      {!loadingHallTickets && Object.keys(existingHallTickets).length > 0 && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineDocumentCheck size={15} />
              Existing Hall Tickets
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span className="em-field-hint">{Object.keys(existingHallTickets).length} exam(s) with hall tickets</span>
              <button
                type="button"
                className="em-btn em-btn-ghost em-btn-sm"
                onClick={() => loadExistingHallTickets(allSemesterExams)}
                title="Refresh"
              >
                <HiOutlineArrowPath size={14} />
              </button>
            </div>
          </div>
          <div className="em-card-body" style={{ padding: 0 }}>
            <div className="em-table-wrapper">
              <table className="em-table">
                <thead>
                  <tr>
                    <th>Exam Name</th>
                    <th>Course</th>
                    <th>Semester</th>
                    <th>Tickets</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(existingHallTickets).map(([examDocId, tickets]) => {
                    const exam = allSemesterExams.find((e) => e.documentId === examDocId);
                    const status = tickets[0]?.HallticketStatus || "Draft";
                    const isPublished = status === "published";
                    return (
                      <tr key={examDocId}>
                        <td style={{ fontWeight: 600 }}>{exam?.examName || "—"}</td>
                        <td>{exam?.course?.courseName || "—"}</td>
                        <td>{exam?.Semester || "—"}</td>
                        <td>
                          <span className="em-subject-tag">{tickets.length}</span>
                        </td>
                        <td>
                          <span className={`em-badge ${isPublished ? "em-badge-success" : "em-badge-neutral"}`}>
                            {isPublished ? "Published" : "Draft"}
                          </span>
                        </td>
                        <td>
                          {!isPublished && (
                            <button
                              className="em-btn em-btn-primary em-btn-sm"
                              onClick={() => handleReleaseHallTickets(examDocId)}
                              disabled={releasingHallTickets === examDocId}
                            >
                              {releasingHallTickets === examDocId ? (
                                <><span className="em-btn-spinner"></span> Releasing...</>
                              ) : (
                                <><HiOutlineCheckBadge size={14} /> Release</>
                              )}
                            </button>
                          )}
                          {isPublished && (
                            <span style={{ fontSize: "0.8rem", color: "var(--em-success)" }}>Released</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Step Indicator */}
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

      {/* Step 1: Exam Selection */}
      <div className="em-card ses-card-highlight">
        <div className="em-card-header">
          <div className="em-card-title">
            <HiOutlineClipboardDocument size={15} />
            Step 1 &mdash; Select Semester Exam
          </div>
          {selectedExam && (
            <button
              type="button"
              className="em-btn em-btn-ghost em-btn-sm"
              onClick={handleReset}
            >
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
                <input
                  type="text"
                  value={faculty?.department?.deptName || "—"}
                  disabled
                />
                <span className="em-field-hint">Auto-set from your profile</span>
              </div>
              <div className="em-form-group">
                <label>
                  Semester Exam <span className="em-required">*</span>
                </label>
                <select
                  value={selectedExamDocId}
                  onChange={(e) => setSelectedExamDocId(e.target.value)}
                  disabled={!!selectedExam}
                >
                  <option value="">
                    {availableExams.length === 0
                      ? "No semester exams available"
                      : "Select Semester Exam"}
                  </option>
                  {availableExams.map((exam) => (
                    <option key={exam.documentId} value={exam.documentId}>
                      {exam.examName} &mdash; {exam.course?.courseName || "—"} ({exam.Semester || "—"})
                    </option>
                  ))}
                </select>
                <span className="em-field-hint">
                  {availableExams.length} exam{availableExams.length !== 1 ? "s" : ""} available for generation
                </span>
              </div>
            </div>

            {/* Auto-populated Exam Details */}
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
                      <span className="ses-detail-label">Subjects</span>
                      <span className="ses-detail-value">{examSubjects.length} assigned</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Step 2: Subject Schedule */}
      {selectedExam && examSubjects.length > 0 && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineCalendarDays size={15} />
              Step 2 &mdash; Subject Exam Schedule ({examSubjects.length} subjects)
            </div>
          </div>
          <div className="em-card-body">
            <div className="ses-schedule-info">
              <HiOutlineClock size={14} />
              <span>Set the date, time, room, and day for each subject. These details will appear on every student's hall ticket.</span>
            </div>
            <div className="ses-schedule-list">
              {examSubjects.map((subject, idx) => (
                <HallTicketSubject
                  key={subject.documentId}
                  subject={subject}
                  index={idx}
                  schedule={subjectSchedules[subject.documentId] || {}}
                  onChange={(schedule) => handleScheduleChange(subject.documentId, schedule)}
                  disabled={isSubmitting}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: HallTicket General Info */}
      {selectedExam && examSubjects.length > 0 && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineBuildingOffice2 size={15} />
              Step 3 &mdash; Hall Ticket Configuration
            </div>
          </div>
          <div className="em-card-body">
            <div className="em-form">
              <div className="em-form-row">
                <div className="em-form-group">
                  <label>
                    Exam Center <span className="em-required">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Main Building, Hall A"
                    value={examCenter}
                    onChange={(e) => setExamCenter(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="em-form-group">
                  <label>Generated Date</label>
                  <input type="date" value={generatedDate} disabled />
                  <span className="em-field-hint">Auto-filled with today's date</span>
                </div>
              </div>

              <div className="em-form-row">
                <div className="em-form-group">
                  <label>Hall Ticket Status</label>
                  <select
                    value={hallticketStatus}
                    onChange={(e) => setHallticketStatus(e.target.value)}
                    disabled={isSubmitting}
                  >
                    {HALL_TICKET_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="em-form-group"></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Student Preview & Generate */}
      {selectedExam && examSubjects.length > 0 && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineUserGroup size={15} />
              Step 4 &mdash; Review Students
              {students.length > 0 && (
                <span className="ses-student-count">{students.length} eligible</span>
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
                Loading eligible students...
              </p>
            </div>
          )}

          {!loadingStudents && students.length === 0 && selectedExam && (
            <div className="em-card-body" style={{ textAlign: "center", padding: "2rem" }}>
              <HiOutlineUserGroup size={32} style={{ opacity: 0.2, marginBottom: "0.5rem" }} />
              <p style={{ color: "var(--em-text-muted)", fontSize: "0.85rem", margin: 0 }}>
                No eligible students found for this exam
              </p>
            </div>
          )}

          {showStudentPreview && students.length > 0 && (
            <div className="em-table-wrapper">
              <table className="em-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Application ID</th>
                    <th>Email</th>
                    <th>Hall Ticket No.</th>
                    <th>Seat</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, idx) => (
                    <tr key={student.documentId}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{student.fullName}</td>
                      <td>
                        <span className="em-subject-tag">
                          {student.applicationID}
                        </span>
                      </td>
                      <td>{student.email || "—"}</td>
                      <td style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--em-primary)", fontFamily: "monospace" }}>
                        {generateHallTicketNo(idx, selectedExam)}
                      </td>
                      <td style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--em-text)", fontFamily: "monospace" }}>
                        {generateSeatNumber(idx)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Mark Entry Status & Release Panel */}
      {selectedExam && examSubjects.length > 0 && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineCheckBadge size={15} />
              Mark Entry Status & Result Release
            </div>
            {results.length > 0 && (
              <button
                type="button"
                className="em-btn em-btn-ghost em-btn-sm"
                onClick={() => setShowReleasePanel(!showReleasePanel)}
              >
                {showReleasePanel ? <HiOutlineEyeSlash size={14} /> : <HiOutlineEye size={14} />}
                {showReleasePanel ? "Hide" : "Show"} Status
              </button>
            )}
          </div>

          {loadingResults && (
            <div className="em-card-body" style={{ textAlign: "center", padding: "1.5rem" }}>
              <div className="em-btn-spinner" style={{ display: "inline-block" }}></div>
              <p style={{ marginTop: "0.5rem", color: "var(--em-text-muted)", fontSize: "0.85rem" }}>
                Loading mark entry status...
              </p>
            </div>
          )}

          {!loadingResults && results.length === 0 && (
            <div className="em-card-body" style={{ textAlign: "center", padding: "2rem" }}>
              <HiOutlineClipboardDocument size={32} style={{ opacity: 0.2, marginBottom: "0.5rem" }} />
              <p style={{ color: "var(--em-text-muted)", fontSize: "0.85rem", margin: 0 }}>
                No results found for this exam yet. Faculty need to enter marks first.
              </p>
            </div>
          )}

          {!loadingResults && results.length > 0 && showReleasePanel && (
            <>
              <div className="em-card-body">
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
              </div>

              {unreleasedResults.length > 0 && (
                <div className="em-card-body" style={{ borderTop: "1px solid var(--em-border)", paddingTop: "1rem" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--em-text-secondary)" }}>
                        <strong>{unreleasedResults.length}</strong> student results are ready to be released.
                        {!allSubjectsEntered && (
                          <span style={{ color: "var(--em-warning)" }}> All subjects must have marks entered before release.</span>
                        )}
                      </p>
                    </div>
                    <button
                      className="em-btn em-btn-primary"
                      onClick={handleReleaseResults}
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
              )}

              {unreleasedResults.length === 0 && results.length > 0 && (
                <div className="em-card-body" style={{ borderTop: "1px solid var(--em-border)", paddingTop: "1rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--em-success)" }}>
                    <HiOutlineCheckCircle size={18} />
                    <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>All results have been released to students.</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Action Buttons */}
      {selectedExam && examSubjects.length > 0 && students.length > 0 && !loadingStudents && (
        <div className="ses-actions">
          <button
            className="em-btn em-btn-ghost"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            <HiOutlineArrowPath size={16} />
            Reset
          </button>
          <button
            className="em-btn em-btn-primary ses-btn-generate"
            onClick={handleGenerate}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="em-btn-spinner"></span> Generating...
              </>
            ) : (
              <>
                <HiOutlineCheckCircle size={16} />
                Generate {students.length} Hall Tickets
              </>
            )}
          </button>
        </div>
      )}

      {/* Confirmation Modal - Hall Ticket Generation */}
      {showConfirm && (
        <div className="em-modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="em-modal" onClick={(e) => e.stopPropagation()}>
            <div className="em-modal-header">
              <div className="em-modal-icon em-icon-warning">
                <HiOutlineExclamationTriangle size={20} />
              </div>
              <h3>Confirm Hall Ticket Generation</h3>
            </div>
            <div className="em-modal-body">
              <p>
                This will generate <strong>{students.length} hall tickets</strong> for{" "}
                <strong>{selectedExam?.examName}</strong>.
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
                    <span className="ses-confirm-label">Course</span>
                    <span className="ses-confirm-value">{selectedExam?.course?.courseName || "—"}</span>
                  </div>
                </li>
                <li>
                  <HiOutlineAcademicCap size={14} />
                  <div>
                    <span className="ses-confirm-label">Semester</span>
                    <span className="ses-confirm-value">{selectedExam?.Semester || "—"}</span>
                  </div>
                </li>
                <li>
                  <HiOutlineClipboardDocument size={14} />
                  <div>
                    <span className="ses-confirm-label">Subjects</span>
                    <span className="ses-confirm-value">{examSubjects.length}</span>
                  </div>
                </li>
                <li>
                  <HiOutlineMapPin size={14} />
                  <div>
                    <span className="ses-confirm-label">Exam Center</span>
                    <span className="ses-confirm-value">{examCenter}</span>
                  </div>
                </li>
                <li>
                  <HiOutlineCheckCircle size={14} />
                  <div>
                    <span className="ses-confirm-label">Status</span>
                    <span className="ses-confirm-value">{hallticketStatus}</span>
                  </div>
                </li>
              </ul>
              <p style={{ marginTop: "0.75rem", fontSize: "0.8rem", color: "var(--em-text-muted)" }}>
                Students will be notified about the published exam.
              </p>
            </div>
            <div className="em-modal-footer">
              <button
                className="em-btn em-btn-ghost"
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>
              <button
                className="em-btn em-btn-primary"
                onClick={handleConfirmGenerate}
              >
                <HiOutlineCheckCircle size={16} />
                Confirm & Generate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal - Release Results */}
      {showReleaseConfirm && (
        <div className="em-modal-overlay" onClick={() => setShowReleaseConfirm(false)}>
          <div className="em-modal" onClick={(e) => e.stopPropagation()}>
            <div className="em-modal-header">
              <div className="em-modal-icon em-icon-success">
                <HiOutlineCheckBadge size={20} />
              </div>
              <h3>Confirm Result Release</h3>
            </div>
            <div className="em-modal-body">
              <p>
                This will release <strong>{unreleasedResults.length} student results</strong> for{" "}
                <strong>{selectedExam?.examName}</strong>.
              </p>
              <p style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "var(--em-text-secondary)" }}>
                Once released, students will be able to view and download their results from their portal.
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
                    <span className="ses-confirm-label">Exam</span>
                    <span className="ses-confirm-value">{selectedExam?.examName || "—"}</span>
                  </div>
                </li>
                <li>
                  <HiOutlineAcademicCap size={14} />
                  <div>
                    <span className="ses-confirm-label">Semester</span>
                    <span className="ses-confirm-value">{selectedExam?.Semester || "—"}</span>
                  </div>
                </li>
                <li>
                  <HiOutlineClipboardDocument size={14} />
                  <div>
                    <span className="ses-confirm-label">Results to Release</span>
                    <span className="ses-confirm-value">{unreleasedResults.length}</span>
                  </div>
                </li>
              </ul>
            </div>
            <div className="em-modal-footer">
              <button className="em-btn em-btn-ghost" onClick={() => setShowReleaseConfirm(false)}>
                Cancel
              </button>
              <button className="em-btn em-btn-primary" onClick={handleConfirmRelease} disabled={isReleasing}>
                <HiOutlineCheckBadge size={16} />
                Confirm & Release
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

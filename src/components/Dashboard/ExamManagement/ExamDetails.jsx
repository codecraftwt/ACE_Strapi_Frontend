import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  HiOutlineArrowLeft,
  HiOutlinePencilSquare,
  HiOutlineArrowUpTray,
  HiOutlineTrash,
  HiOutlineDocumentText,
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineAcademicCap,
  HiOutlineBuildingOffice2,
  HiOutlineBookOpen,
} from "react-icons/hi2";
import { examApi } from "../../../services/examService";
import "./ExamManagement.css";

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusBadge(status) {
  switch (status) {
    case "Draft":
      return "em-badge em-badge-neutral";
    case "Published":
      return "em-badge em-badge-success";
    case "Completed":
      return "em-badge em-badge-purple";
    default:
      return "em-badge em-badge-neutral";
  }
}

export default function ExamDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditMode = searchParams.get("edit") === "true";

  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [examName, setExamName] = useState("");
  const [editStatus, setEditStatus] = useState("Draft");
  const [editTestDate, setEditTestDate] = useState("");
  const [editTestTime, setEditTestTime] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteModal, setDeleteModal] = useState(false);
  const [publishModal, setPublishModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    loadExam();
  }, [id]);

  useEffect(() => {
    if (isEditMode && exam) {
      setEditMode(true);
      setExamName(exam.examName || "");
      setEditStatus(exam.Examstatus || "Draft");
      setEditTestDate(exam.TestDate || "");
      setEditTestTime(exam.TestTime ? exam.TestTime.slice(0, 5) : "");
      setSelectedSubjects((exam.subjects || []).map((s) => s.documentId));
    }
  }, [isEditMode, exam]);

  const loadExam = async () => {
    setLoading(true);
    try {
      const res = await examApi.getExamById(id);
      if (res?.data) {
        setExam(res.data);
      } else {
        toast.error("Exam not found");
        navigate("/dashboard/exams");
      }
    } catch {
      toast.error("Failed to load exam details");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!examName.trim()) {
      toast.error("Exam name is required");
      return;
    }
    if (selectedSubjects.length === 0) {
      toast.error("Please select at least one subject");
      return;
    }

    setIsSaving(true);
    try {
      const updatePayload = {
        examName: examName.trim(),
        subjects: selectedSubjects,
        Examstatus: editStatus,
      };
      if (exam.examTiype !== "Semester Exam") {
        updatePayload.TestDate = editTestDate;
        updatePayload.TestTime = editTestTime
          ? `${editTestTime}:00.000`
          : "";
      }
      const result = await examApi.updateExam(exam.documentId, updatePayload);
      if (result.error) {
        toast.error(result.error.message || "Failed to update exam");
        return;
      }
      toast.success("Exam updated successfully");
      setEditMode(false);
      loadExam();
    } catch {
      toast.error("Failed to update exam");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const result = await examApi.publishExam(exam.documentId);
      if (result.error) {
        toast.error(result.error.message || "Failed to publish exam");
        return;
      }
      toast.success("Exam published. Students will be notified.");
      setPublishModal(false);
      loadExam();
    } catch {
      toast.error("Failed to publish exam");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await examApi.deleteExam(exam.documentId);
      if (result.error) {
        toast.error(result.error.message || "Failed to delete exam");
        return;
      }
      toast.success("Exam deleted successfully");
      navigate("/dashboard/exams");
    } catch {
      toast.error("Failed to delete exam");
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="exam-management">
        <div className="em-skeleton">
          <div className="em-skeleton-header"></div>
          <div className="em-skeleton-stats">
            <div className="em-skeleton-card"></div>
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

  if (!exam) return null;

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
            <h2>{exam.examName}</h2>
            <p>
              <span
                className={getStatusBadge(exam.Examstatus)}
                style={{ marginRight: "0.5rem" }}
              >
                {exam.Examstatus}
              </span>
              {exam.examTiype} &mdash; {exam.Semester}
            </p>
          </div>
          <div className="em-header-actions">
            {exam.Examstatus === "Draft" && !editMode && (
              <>
                <button
                  className="em-btn em-btn-ghost"
                  onClick={() => {
                    setEditMode(true);
                    setExamName(exam.examName || "");
                    setEditStatus(exam.Examstatus || "Draft");
                    setEditTestDate(exam.TestDate || "");
                    setEditTestTime(
                      exam.TestTime ? exam.TestTime.slice(0, 5) : ""
                    );
                    setSelectedSubjects(
                      (exam.subjects || []).map((s) => s.documentId)
                    );
                  }}
                >
                  <HiOutlinePencilSquare size={16} />
                  Edit
                </button>
                <button
                  className="em-btn em-btn-success"
                  onClick={() => setPublishModal(true)}
                >
                  <HiOutlineArrowUpTray size={16} />
                  Publish
                </button>
              </>
            )}
            {exam.Examstatus !== "Published" && !editMode && (
              <button
                className="em-btn em-btn-danger"
                onClick={() => setDeleteModal(true)}
              >
                <HiOutlineTrash size={16} />
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Exam Info Card */}
      <div className="em-card">
        <div className="em-card-header">
          <div className="em-card-title">
            <HiOutlineDocumentText size={15} />
            Exam Information
          </div>
        </div>
        <div className="em-card-body">
          {editMode ? (
            <div className="em-form">
              <div className="em-form-row">
                <div className="em-form-group">
                  <label>
                    Exam Name <span className="em-required">*</span>
                  </label>
                  <input
                    type="text"
                    value={examName}
                    onChange={(e) => setExamName(e.target.value)}
                  />
                </div>
                <div className="em-form-group">
                  <label>Exam Type</label>
                  <input
                    type="text"
                    value={exam.examTiype || "—"}
                    disabled
                  />
                </div>
              </div>
              <div className="em-form-row">
                <div className="em-form-group">
                  <label>Semester</label>
                  <input
                    type="text"
                    value={exam.Semester || "—"}
                    disabled
                  />
                </div>
                <div className="em-form-group">
                  <label>Course</label>
                  <input
                    type="text"
                    value={exam.course?.courseName || "—"}
                    disabled
                  />
                </div>
              </div>
              <div className="em-form-row">
                <div className="em-form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    value={exam.department?.deptName || "—"}
                    disabled
                  />
                </div>
                <div className="em-form-group">
                  <label>Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              {exam.examTiype !== "Semester Exam" && (
                <div className="em-form-row">
                  <div className="em-form-group">
                    <label>Test Date</label>
                    <input
                      type="date"
                      value={editTestDate}
                      onChange={(e) => setEditTestDate(e.target.value)}
                    />
                  </div>
                  <div className="em-form-group">
                    <label>Test Time</label>
                    <input
                      type="time"
                      value={editTestTime}
                      onChange={(e) => setEditTestTime(e.target.value)}
                    />
                  </div>
                </div>
              )}
              <div className="em-form-group full-width">
                <label>
                  Subjects <span className="em-required">*</span>
                </label>
                <div className="em-subject-list">
                  {(exam.subjects || []).map((subject) => (
                    <label
                      key={subject.documentId}
                      className="em-subject-item"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSubjects.includes(
                          subject.documentId
                        )}
                        onChange={() => {
                          setSelectedSubjects((prev) =>
                            prev.includes(subject.documentId)
                              ? prev.filter(
                                  (docId) => docId !== subject.documentId
                                )
                              : [...prev, subject.documentId]
                          );
                        }}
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
                  ))}
                </div>
              </div>
              <div className="em-form-actions">
                <button
                  className="em-btn em-btn-ghost"
                  onClick={() => setEditMode(false)}
                >
                  Cancel
                </button>
                <button
                  className="em-btn em-btn-primary"
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <span className="em-btn-spinner"></span> Saving...
                    </>
                  ) : (
                    <>
                      <HiOutlinePencilSquare size={16} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="em-detail-info-grid">
              <div className="em-detail-field">
                <span className="em-detail-field-label">Exam Name</span>
                <span className="em-detail-field-value">
                  {exam.examName}
                </span>
              </div>
              <div className="em-detail-field">
                <span className="em-detail-field-label">Exam Type</span>
                <span className="em-detail-field-value">
                  {exam.examTiype}
                </span>
              </div>
              <div className="em-detail-field">
                <span className="em-detail-field-label">Semester</span>
                <span className="em-detail-field-value">
                  {exam.Semester}
                </span>
              </div>
              <div className="em-detail-field">
                <span className="em-detail-field-label">Department</span>
                <span className="em-detail-field-value">
                  {exam.department?.deptName || "—"}
                </span>
              </div>
              <div className="em-detail-field">
                <span className="em-detail-field-label">Course</span>
                <span className="em-detail-field-value">
                  {exam.course?.courseName || "—"}
                </span>
              </div>
              <div className="em-detail-field">
                <span className="em-detail-field-label">Status</span>
                <span className={getStatusBadge(exam.Examstatus)}>
                  {exam.Examstatus}
                </span>
              </div>
              {exam.examTiype !== "Semester Exam" && (
                <>
                  <div className="em-detail-field">
                    <span className="em-detail-field-label">Test Date</span>
                    <span className="em-detail-field-value">
                      {exam.TestDate || "—"}
                    </span>
                  </div>
                  <div className="em-detail-field">
                    <span className="em-detail-field-label">Test Time</span>
                    <span className="em-detail-field-value">
                      {exam.TestTime || "—"}
                    </span>
                  </div>
                </>
              )}
              <div className="em-detail-field">
                <span className="em-detail-field-label">Created By</span>
                <span className="em-detail-field-value">
                  {exam.users_permissions_user?.username || "—"}
                </span>
              </div>
              <div className="em-detail-field">
                <span className="em-detail-field-label">Created Date</span>
                <span className="em-detail-field-value">
                  {formatDate(exam.createdAt)}
                </span>
              </div>
              <div className="em-detail-field">
                <span className="em-detail-field-label">Last Updated</span>
                <span className="em-detail-field-value">
                  {formatDate(exam.updatedAt)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subjects Card */}
      <div className="em-card">
        <div className="em-card-header">
          <div className="em-card-title">
            <HiOutlineBookOpen size={15} />
            Subjects ({(exam.subjects || []).length})
          </div>
        </div>
        <div className="em-table-wrapper">
          <table className="em-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Subject Name</th>
                <th>Subject Code</th>
                <th>Semester</th>
              </tr>
            </thead>
            <tbody>
              {(exam.subjects || []).length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: "center",
                      padding: "2rem",
                      color: "var(--em-text-muted)",
                    }}
                  >
                    No subjects assigned to this exam
                  </td>
                </tr>
              ) : (
                exam.subjects.map((subject, idx) => (
                  <tr key={subject.id}>
                    <td>{idx + 1}</td>
                    <td style={{ fontWeight: 600 }}>
                      {subject.subjectName}
                    </td>
                    <td>
                      <span className="em-subject-tag">
                        {subject.SubjectCode}
                      </span>
                    </td>
                    <td>{subject.semester}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Modal */}
      {deleteModal && (
        <div
          className="em-modal-overlay"
          onClick={() => setDeleteModal(false)}
        >
          <div className="em-modal" onClick={(e) => e.stopPropagation()}>
            <div className="em-modal-header">
              <div className="em-modal-icon em-icon-danger">
                <HiOutlineTrash size={20} />
              </div>
              <h3>Delete Exam</h3>
            </div>
            <div className="em-modal-body">
              <p>
                Are you sure you want to delete{" "}
                <strong>{exam.examName}</strong>? This action cannot be
                undone.
              </p>
            </div>
            <div className="em-modal-footer">
              <button
                className="em-btn em-btn-ghost"
                onClick={() => setDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                className="em-btn em-btn-danger"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <>
                    <span className="em-btn-spinner"></span> Deleting...
                  </>
                ) : (
                  <>
                    <HiOutlineTrash size={14} />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Publish Modal */}
      {publishModal && (
        <div
          className="em-modal-overlay"
          onClick={() => setPublishModal(false)}
        >
          <div className="em-modal" onClick={(e) => e.stopPropagation()}>
            <div className="em-modal-header">
              <div className="em-modal-icon em-icon-warning">
                <HiOutlineArrowUpTray size={20} />
              </div>
              <h3>Publish Exam</h3>
            </div>
            <div className="em-modal-body">
              <p>
                Are you sure you want to publish{" "}
                <strong>{exam.examName}</strong>? Students will be notified
                after publishing.
              </p>
            </div>
            <div className="em-modal-footer">
              <button
                className="em-btn em-btn-ghost"
                onClick={() => setPublishModal(false)}
              >
                Cancel
              </button>
              <button
                className="em-btn em-btn-success"
                onClick={handlePublish}
                disabled={isPublishing}
              >
                {isPublishing ? (
                  <>
                    <span className="em-btn-spinner"></span> Publishing...
                  </>
                ) : (
                  <>
                    <HiOutlineArrowUpTray size={14} />
                    Publish
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
  HiOutlinePlus,
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineArrowUpTray,
  HiOutlineDocumentText,
  HiOutlineMagnifyingGlass,
  HiOutlineFunnel,
} from "react-icons/hi2";
import { examApi } from "../../../services/examService";
import "./ExamManagement.css";

const EXAM_TYPES = [
  { label: "Unit Test", value: "Unit Test " },
  { label: "Internal", value: "Internal" },
  { label: "Semester Exam", value: "Semester Exam" },
];
const SEMESTERS = [
  "Semester 1","Semester 2","Semester 3","Semester 4",
  "Semester 5","Semester 6","Semester 7","Semester 8",
];
const STATUS_OPTIONS = ["Draft", "Published", "Completed"];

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

export default function ExamManagement() {
  const navigate = useNavigate();
  const location = useLocation();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [faculty, setFaculty] = useState(null);

  const [filterType, setFilterType] = useState("");
  const [filterSemester, setFilterSemester] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [deleteModal, setDeleteModal] = useState(null);
  const [publishModal, setPublishModal] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const isHOD = faculty?.designation?.toLowerCase().trim() === "hod";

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
    loadExams();
  }, []);

  const loadExams = async () => {
    setLoading(true);
    try {
      const res = await examApi.getExams();
      setExams(res?.data || []);
    } catch {
      toast.error("Failed to load exams");
    } finally {
      setLoading(false);
    }
  };

  const facultyExams = exams.filter((exam) => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user.documentId) return false;
    return exam.users_permissions_user?.documentId === user.documentId;
  });

  const filteredExams = facultyExams.filter((exam) => {
    if (filterType && exam.examTiype !== filterType) return false;
    if (filterSemester && exam.Semester !== filterSemester) return false;
    if (filterStatus && exam.Examstatus !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const name = (exam.examName || "").toLowerCase();
      const course = (exam.course?.courseName || "").toLowerCase();
      if (!name.includes(q) && !course.includes(q))
        return false;
    }
    return true;
  });

  const stats = {
    total: facultyExams.length,
    draft: facultyExams.filter((e) => e.Examstatus === "Draft").length,
    published: facultyExams.filter((e) => e.Examstatus === "Published").length,
    completed: facultyExams.filter((e) => e.Examstatus === "Completed").length,
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setIsDeleting(true);
    try {
      const result = await examApi.deleteExam(deleteModal.documentId);
      if (result.error) {
        toast.error(result.error.message || "Failed to delete exam");
        return;
      }
      toast.success("Exam deleted successfully");
      setDeleteModal(null);
      loadExams();
    } catch {
      toast.error("Failed to delete exam");
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePublish = async () => {
    if (!publishModal) return;
    setIsPublishing(true);
    try {
      const result = await examApi.publishExam(publishModal.documentId);
      if (result.error) {
        toast.error(result.error.message || "Failed to publish exam");
        return;
      }
      toast.success("Exam published. Students will be notified.");
      setPublishModal(null);
      loadExams();
    } catch {
      toast.error("Failed to publish exam");
    } finally {
      setIsPublishing(false);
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
            <div className="em-skeleton-card"></div>
          </div>
          <div className="em-skeleton-rows">
            {[...Array(5)].map((_, i) => (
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
            <HiOutlineDocumentText size={22} />
          </div>
          <div className="em-header-text">
            <h2>Exam Management</h2>
            <p>Create and manage faculty examinations</p>
          </div>
          <div className="em-header-actions">
            {isHOD && (
              <button
                className="em-btn em-btn-primary em-btn-create"
                onClick={() => navigate("/dashboard/exams/create")}
              >
                <span className="em-btn-create-icon"><HiOutlinePlus size={16} /></span>
                <span className="em-btn-create-text">Create Exam</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="em-stats">
        <div className="em-stat-card">
          <div className="em-stat-icon em-icon-primary">
            <HiOutlineDocumentText size={18} />
          </div>
          <div className="em-stat-info">
            <span className="em-stat-value">{stats.total}</span>
            <span className="em-stat-label">Total Exams</span>
          </div>
        </div>
        <div className="em-stat-card">
          <div className="em-stat-icon em-icon-warning">
            <HiOutlinePencilSquare size={18} />
          </div>
          <div className="em-stat-info">
            <span className="em-stat-value">{stats.draft}</span>
            <span className="em-stat-label">Draft</span>
          </div>
        </div>
        <div className="em-stat-card">
          <div className="em-stat-icon em-icon-success">
            <HiOutlineArrowUpTray size={18} />
          </div>
          <div className="em-stat-info">
            <span className="em-stat-value">{stats.published}</span>
            <span className="em-stat-label">Published</span>
          </div>
        </div>
        <div className="em-stat-card">
          <div className="em-stat-icon em-icon-danger">
            <HiOutlineFunnel size={18} />
          </div>
          <div className="em-stat-info">
            <span className="em-stat-value">{stats.completed}</span>
            <span className="em-stat-label">Completed</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="em-card">
        <div className="em-card-header">
          <div className="em-card-title">
            <HiOutlineFunnel size={15} />
            Filters
          </div>
        </div>
        <div className="em-card-body">
          <div className="em-filter-grid">
            <div className="filter-group">
              <label>Exam Type</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="">All Types</option>
                {EXAM_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Semester</label>
              <select
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
              >
                <option value="">All Semesters</option>
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All Status</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Search</label>
              <div className="em-search-bar">
                <HiOutlineMagnifyingGlass size={16} />
                <input
                  type="text"
                  placeholder="Search by name or course..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      {filteredExams.length === 0 ? (
        <div className="em-empty-state">
          <HiOutlineDocumentText size={48} style={{ opacity: 0.2 }} />
          <h3>No Exams Found</h3>
          <p>
            {facultyExams.length === 0
              ? "You haven't created any exams yet. Click 'Create Exam' to get started."
              : "No exams match your current filters. Try adjusting your search."}
          </p>
          {facultyExams.length === 0 && isHOD && (
            <button
              className="em-btn em-btn-primary em-btn-create"
              onClick={() => navigate("/dashboard/exams/create")}
              style={{ marginTop: "0.5rem" }}
            >
              <span className="em-btn-create-icon"><HiOutlinePlus size={16} /></span>
              <span className="em-btn-create-text">Create Your First Exam</span>
            </button>
          )}
        </div>
      ) : (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineDocumentText size={15} />
              Your Exams ({filteredExams.length})
            </div>
          </div>
          <div className="em-table-wrapper">
            <table className="em-table">
              <thead>
                <tr>
                  <th>Exam Name</th>
                  <th>Type</th>
                  <th>Semester</th>
                  <th>Course</th>
                  <th>Subjects</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map((exam) => (
                  <tr key={exam.documentId}>
                    <td style={{ fontWeight: 600 }}>{exam.examName}</td>
                    <td>
                      <span className="em-badge em-badge-warning">
                        {exam.examTiype}
                      </span>
                    </td>
                    <td>{exam.Semester}</td>
                    <td>{exam.course?.courseName || "—"}</td>
                    <td>
                      <div className="em-subjects-cell">
                        {(exam.subjects || []).slice(0, 3).map((subj) => (
                          <span key={subj.id} className="em-subject-tag">
                            {subj.subjectName}
                          </span>
                        ))}
                        {(exam.subjects || []).length > 3 && (
                          <span className="em-subject-tag">
                            +{exam.subjects.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={getStatusBadge(exam.Examstatus)}>
                        {exam.Examstatus}
                      </span>
                    </td>
                    <td>{formatDate(exam.createdAt)}</td>
                    <td>
                      <div className="em-actions-cell">
                        <button
                          className="em-action-btn em-action-view"
                          title="View"
                          onClick={() =>
                            navigate(`/dashboard/exams/${exam.documentId}`)
                          }
                        >
                          <HiOutlineEye size={14} />
                        </button>
                        {isHOD && exam.Examstatus === "Draft" && (
                          <button
                            className="em-action-btn em-action-edit"
                            title="Edit"
                            onClick={() =>
                              navigate(
                                `/dashboard/exams/${exam.documentId}?edit=true`
                              )
                            }
                          >
                            <HiOutlinePencilSquare size={14} />
                          </button>
                        )}
                        {isHOD && exam.Examstatus === "Draft" && (
                          <button
                            className="em-action-btn em-action-publish"
                            title="Publish"
                            onClick={() => setPublishModal(exam)}
                          >
                            <HiOutlineArrowUpTray size={14} />
                          </button>
                        )}
                        {isHOD && (
                          <button
                            className="em-action-btn em-action-delete"
                            title="Delete"
                            onClick={() => setDeleteModal(exam)}
                          >
                            <HiOutlineTrash size={14} />
                          </button>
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

      {/* Delete Modal */}
      {deleteModal && (
        <div
          className="em-modal-overlay"
          onClick={() => setDeleteModal(null)}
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
                <strong>{deleteModal.examName}</strong>? This action cannot be
                undone.
              </p>
            </div>
            <div className="em-modal-footer">
              <button
                className="em-btn em-btn-ghost"
                onClick={() => setDeleteModal(null)}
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
          onClick={() => setPublishModal(null)}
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
                <strong>{publishModal.examName}</strong>? Students will be
                notified after publishing.
              </p>
            </div>
            <div className="em-modal-footer">
              <button
                className="em-btn em-btn-ghost"
                onClick={() => setPublishModal(null)}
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

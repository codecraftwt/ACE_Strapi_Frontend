import { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineXMark,
  HiOutlineMagnifyingGlass,
  HiOutlineFunnel,
  HiOutlineBookOpen,
  HiOutlineDocumentText,
  HiOutlineAcademicCap,
  HiOutlineClock,
  HiOutlinePaperClip,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from "react-icons/hi2";
import config from "../../../config";
import usePermissions from "../../../hooks/usePermissions";
import "./SyllabusManagement.css";

const SEMESTER_OPTIONS = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8",
];

const TYPE_OPTIONS = ["Theory", "Practical"];

export default function SyllabusManagement({ faculty }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterSemester, setFilterSemester] = useState("all");
  const [filterCourse, setFilterCourse] = useState("all");
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    subjectName: "",
    SubjectCode: "",
    Type: "Theory",
    semester: "",
    course: "",
    facultyMember: "",
  });

  const [docFile, setDocFile] = useState(null);
  const [docPreview, setDocPreview] = useState(null);
  const [existingDocName, setExistingDocName] = useState("");

  const [courses, setCourses] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [formLoading, setFormLoading] = useState(true);

  const { canCreate, canUpdate, canDelete } = usePermissions();
  const canCreateSubject = canCreate("api::subject");
  const canEditSubject = canUpdate("api::subject");
  const canDelSubject = canDelete("api::subject");

  const deptDocId = faculty?.department?.documentId;

  const fetchSubjects = useCallback(async () => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/subjects` +
          `?populate[department]=true` +
          `&populate[course]=true` +
          `&populate[Document]=true` +
          `&populate[faculty]=true` +
          `&filters[department][documentId][$eq]=${deptDocId}` +
          `&sort[0]=semester:asc` +
          `&sort[1]=subjectName:asc`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setItems(res?.data?.data || []);
    } catch (err) {
      console.error("Fetch subjects error:", err);
      toast.error("Failed to load subjects.");
    } finally {
      setLoading(false);
    }
  }, [deptDocId]);

  const fetchCourses = useCallback(async () => {
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/courses?populate=department`
      );
      setCourses(res?.data?.data || []);
    } catch {
      toast.error("Unable to load courses.");
    } finally {
      setFormLoading(false);
    }
  }, []);

  const fetchFacultyList = useCallback(async () => {
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/faculties?filters[department][documentId][$eq]=${deptDocId}`
      );
      setFacultyList(res?.data?.data || []);
    } catch {
      toast.error("Unable to load faculty list.");
    }
  }, [deptDocId]);

  useEffect(() => {
    fetchSubjects();
    fetchCourses();
    if (deptDocId) fetchFacultyList();
  }, [fetchSubjects, fetchCourses, fetchFacultyList, deptDocId]);

  useEffect(() => {
    setPage(1);
  }, [search, filterSemester, filterCourse]);

  const filteredCourses = useMemo(() => {
    if (!deptDocId) return [];
    return courses.filter(
      (c) => c.department && c.department.documentId === deptDocId
    );
  }, [deptDocId, courses]);

  const filtered = useMemo(() => {
    let result = items;
    if (filterSemester !== "all") {
      result = result.filter((i) => i.semester === filterSemester);
    }
    if (filterCourse !== "all") {
      result = result.filter((i) => i.course?.documentId === filterCourse);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          (i.subjectName || "").toLowerCase().includes(q) ||
          (i.SubjectCode || "").toLowerCase().includes(q) ||
          (i.Type || "").toLowerCase().includes(q) ||
          (i.semester || "").toLowerCase().includes(q) ||
          (i.course?.courseName || "").toLowerCase().includes(q) ||
          (i.faculty?.Name || "").toLowerCase().includes(q)
      );
    }
    return result;
  }, [items, search, filterSemester, filterCourse]);

  const PAGE_SIZE = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const summary = useMemo(() => {
    const total = items.length;
    const semesters = new Set(items.map((i) => i.semester).filter(Boolean)).size;
    const withDocs = items.filter((i) => i.Document?.url).length;
    const courses = new Set(
      items.map((i) => i.course?.courseName).filter(Boolean)
    ).size;
    return { total, semesters, withDocs, courses };
  }, [items]);

  const uniqueSemesters = useMemo(
    () =>
      [...new Set(items.map((i) => i.semester).filter(Boolean))].sort(
        (a, b) => {
          const na = parseInt(a.replace(/\D/g, ""), 10);
          const nb = parseInt(b.replace(/\D/g, ""), 10);
          return na - nb;
        }
      ),
    [items]
  );

  const uniqueCourses = useMemo(
    () =>
      items
        .map((i) => i.course)
        .filter((c) => c?.documentId && c?.courseName)
        .filter(
          (c, idx, arr) =>
            arr.findIndex((x) => x.documentId === c.documentId) === idx
        )
        .sort((a, b) => a.courseName.localeCompare(b.courseName)),
    [items]
  );

  const openCreate = () => {
    if (!canCreateSubject) {
      toast.error("You do not have permission to create subjects.");
      return;
    }
    setEditItem(null);
    setForm({
      subjectName: "",
      SubjectCode: "",
      Type: "Theory",
      semester: "",
      course: "",
      facultyMember: "",
    });
    setDocFile(null);
    setDocPreview(null);
    setExistingDocName("");
    setShowModal(true);
  };

  const openEdit = (item) => {
    if (!canEditSubject) {
      toast.error("You do not have permission to edit subjects.");
      return;
    }
    setEditItem(item);
    setForm({
      subjectName: item.subjectName || "",
      SubjectCode: item.SubjectCode || "",
      Type: item.Type || "Theory",
      semester: item.semester || "",
      course: item.course?.documentId || "",
      facultyMember: item.faculty?.documentId || "",
    });
    setDocFile(null);
    setDocPreview(null);
    setExistingDocName("");
    if (item.Document?.url) {
      setDocPreview(`${config.BASE_URL}${item.Document.url}`);
      setExistingDocName(item.Document.name || "");
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditItem(null);
    setDocFile(null);
    setDocPreview(null);
    setExistingDocName("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        toast.error("File must be under 20MB.");
        return;
      }
      setDocFile(file);
      setDocPreview(URL.createObjectURL(file));
      setExistingDocName("");
    }
  };

  const handleSave = async () => {
    if (!form.subjectName.trim()) {
      toast.error("Subject name is required.");
      return;
    }
    if (!form.SubjectCode.trim()) {
      toast.error("Subject code is required.");
      return;
    }
    if (!form.semester) {
      toast.error("Semester is required.");
      return;
    }
    if (!form.course) {
      toast.error("Course is required.");
      return;
    }

    const token = localStorage.getItem("jwt");
    if (!token) {
      toast.error("Session expired. Please login again.");
      return;
    }

    setSaving(true);
    try {
      let documentId = null;
      if (docFile) {
        const fd = new FormData();
        fd.append("files", docFile);
        const res = await axios.post(`${config.BASE_URL}/api/upload`, fd, {
          headers: { Authorization: `Bearer ${token}` },
        });
        documentId = res?.data?.[0]?.id;
      }

      const payload = {
        subjectName: form.subjectName.trim(),
        SubjectCode: form.SubjectCode.trim(),
        Type: form.Type,
        semester: form.semester,
        course: { connect: [form.course] },
        department: { connect: [deptDocId] },
        ...(form.facultyMember ? { faculty: { connect: [form.facultyMember] } } : {}),
        ...(documentId ? { Document: documentId } : {}),
      };

      if (editItem) {
        const docId = editItem.documentId || editItem.id;
        await axios.put(
          `${config.BASE_URL}/api/subjects/${docId}`,
          { data: payload },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Subject updated successfully.");
      } else {
        await axios.post(
          `${config.BASE_URL}/api/subjects`,
          { data: payload },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Subject created successfully.");
      }

      closeModal();
      fetchSubjects();
    } catch (err) {
      const status = err.response?.status;
      const errorMsg = err.response?.data?.error?.message;
      if (status === 403) {
        toast.error("You do not have permission. Contact the admin.");
      } else if (errorMsg) {
        toast.error(errorMsg);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
      console.error("Save subject error:", err.response?.data || err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (
      !window.confirm(
        `Delete "${item.subjectName}" (${item.SubjectCode || "No code"})?`
      )
    )
      return;

    const token = localStorage.getItem("jwt");
    if (!token) return;

    try {
      const docId = item.documentId || item.id;
      await axios.delete(`${config.BASE_URL}/api/subjects/${docId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Subject deleted.");
      fetchSubjects();
    } catch (err) {
      if (err.response?.status === 403) {
        toast.error("You do not have permission to delete. Contact the admin.");
      } else {
        toast.error("Failed to delete subject.");
      }
    }
  };

  if (loading) {
    return (
      <div className="sm-page">
        <div className="sm-loader">
          <div className="sm-spinner" />
          <p>Loading subjects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sm-page">
      <div className="sm-header">
        <div>
          <span className="sm-kicker">Academic Panel</span>
          <h2>Subject Management</h2>
          <p className="sm-subtitle">
            Create and manage subjects, codes, types, and course documents for
            your department.
          </p>
        </div>
        {canCreateSubject && (
          <button
            type="button"
            className="sm-btn sm-btn-primary"
            onClick={openCreate}
          >
            <HiOutlinePlus />
            New Subject
          </button>
        )}
      </div>

      <div className="sm-summary">
        <div className="sm-summary-card">
          <HiOutlineBookOpen />
          <div>
            <span>Total Subjects</span>
            <strong>{summary.total}</strong>
          </div>
        </div>
        <div className="sm-summary-card sm-summary-semesters">
          <HiOutlineClock />
          <div>
            <span>Semesters</span>
            <strong>{summary.semesters}</strong>
          </div>
        </div>
        <div className="sm-summary-card sm-summary-docs">
          <HiOutlinePaperClip />
          <div>
            <span>With Documents</span>
            <strong>{summary.withDocs}</strong>
          </div>
        </div>
        <div className="sm-summary-card sm-summary-subjects">
          <HiOutlineAcademicCap />
          <div>
            <span>Courses</span>
            <strong>{summary.courses}</strong>
          </div>
        </div>
      </div>

      {uniqueSemesters.length > 1 && (
        <div className="sm-status-tabs">
          <button
            className={`sm-status-tab ${filterSemester === "all" ? "is-active" : ""}`}
            onClick={() => setFilterSemester("all")}
          >
            All
          </button>
          {uniqueSemesters.map((s) => (
            <button
              key={s}
              className={`sm-status-tab ${filterSemester === s ? "is-active" : ""}`}
              onClick={() => setFilterSemester(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="sm-toolbar">
        <div className="sm-toolbar-left">
          <div className="sm-search">
            <HiOutlineMagnifyingGlass />
            <input
              type="text"
              placeholder="Search by name, code, type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="sm-filter-group">
            <div className="sm-course-filter">
              <HiOutlineAcademicCap />
              <select
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
              >
                <option value="all">All Courses</option>
                {uniqueCourses.map((c) => (
                  <option key={c.documentId} value={c.documentId}>
                    {c.courseName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="sm-filter-pill">
          <HiOutlineFunnel />
          <span>
            {filtered.length} of {items.length}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="sm-empty">
          <HiOutlineDocumentText />
          <h4>No subjects found</h4>
          <p>
            {search || filterSemester !== "all" || filterCourse !== "all"
              ? "No subjects match your search or filter."
              : "No subjects yet. Click 'New Subject' to add one."}
          </p>
        </div>
      ) : (
        <div className="sm-table-wrap">
          <table className="sm-table">
            <thead>
              <tr>
                <th>Semester</th>
                <th>Subject Name</th>
                <th>Code</th>
                <th>Type</th>
                <th>Course</th>
                <th>Faculty</th>
                <th>Document</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((item) => (
                <tr key={item.documentId || item.id}>
                  <td className="sm-semester-cell">
                    <HiOutlineClock className="sm-semester-icon" />
                    {item.semester || "\u2014"}
                  </td>
                  <td className="sm-name">{item.subjectName || "\u2014"}</td>
                  <td>
                    <span className="sm-code-badge">
                      {item.SubjectCode || "\u2014"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`sm-type-badge ${
                        item.Type === "Practical"
                          ? "sm-type-badge--practical"
                          : "sm-type-badge--theory"
                      }`}
                    >
                      {item.Type || "Theory"}
                    </span>
                  </td>
                  <td>{item.course?.courseName || "\u2014"}</td>
                  <td>{item.faculty?.Name || "\u2014"}</td>
                  <td>
                    {item.Document?.url ? (
                      <span className="sm-doc-attached">
                        <HiOutlinePaperClip />
                        {item.Document.name || "Attached"}
                      </span>
                    ) : (
                      "\u2014"
                    )}
                  </td>
                  <td>
                    <div className="sm-actions">
                      <button
                        type="button"
                        className="sm-action-btn sm-action-view"
                        onClick={() => setViewItem(item)}
                        title="View Details"
                      >
                        <HiOutlineEye />
                      </button>
                      {canEditSubject && (
                        <button
                          type="button"
                          className="sm-action-btn sm-action-edit"
                          onClick={() => openEdit(item)}
                          title="Edit"
                        >
                          <HiOutlinePencilSquare />
                        </button>
                      )}
                      {canDelSubject && (
                        <button
                          type="button"
                          className="sm-action-btn sm-action-delete"
                          onClick={() => handleDelete(item)}
                          title="Delete"
                        >
                          <HiOutlineTrash />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="sm-pagination">
          <span className="sm-pagination-info">
            Page {safePage} of {totalPages}
          </span>
          <div className="sm-pagination-btns">
            <button
              type="button"
              className="sm-btn sm-btn-secondary sm-btn-page"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <HiOutlineChevronLeft />
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => {
                if (totalPages <= 7) return true;
                if (p === 1 || p === totalPages) return true;
                if (Math.abs(p - safePage) <= 1) return true;
                return false;
              })
              .reduce((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1) {
                  acc.push("...");
                }
                acc.push(p);
                return acc;
              }, [])
              .map((p, idx) =>
                p === "..." ? (
                  <span key={`dots-${idx}`} className="sm-pagination-dots">
                    ...
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    className={`sm-btn sm-btn-page ${safePage === p ? "sm-btn-page--active" : ""}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                )
              )}
            <button
              type="button"
              className="sm-btn sm-btn-secondary sm-btn-page"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <HiOutlineChevronRight />
            </button>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewItem && (
        <div
          className="sm-modal-overlay"
          onClick={() => setViewItem(null)}
        >
          <div
            className="sm-modal sm-modal-view"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="sm-modal-close"
              onClick={() => setViewItem(null)}
            >
              <HiOutlineXMark />
            </button>
            <div className="sm-modal-header">
              <h3>Subject Details</h3>
            </div>
            <div className="sm-modal-body">
              <div className="sm-row">
                <div className="sm-field">
                  <label>Subject Name</label>
                  <p className="sm-value">{viewItem.subjectName || "\u2014"}</p>
                </div>
                <div className="sm-field">
                  <label>Subject Code</label>
                  <p className="sm-value">{viewItem.SubjectCode || "\u2014"}</p>
                </div>
              </div>

              <div className="sm-row">
                <div className="sm-field">
                  <label>Type</label>
                  <p className="sm-value">{viewItem.Type || "\u2014"}</p>
                </div>
                <div className="sm-field">
                  <label>Semester</label>
                  <p className="sm-value">{viewItem.semester || "\u2014"}</p>
                </div>
              </div>

              <div className="sm-row">
                <div className="sm-field">
                  <label>Course</label>
                  <p className="sm-value">
                    {viewItem.course?.courseName || "\u2014"}
                  </p>
                </div>
                <div className="sm-field">
                  <label>Department</label>
                  <p className="sm-value">
                    {viewItem.department?.deptName || "\u2014"}
                  </p>
                </div>
              </div>

              <div className="sm-row">
                <div className="sm-field">
                  <label>Assigned Faculty</label>
                  <p className="sm-value">
                    {viewItem.faculty?.Name || "\u2014"}
                  </p>
                </div>
                <div className="sm-field" />
              </div>

              {viewItem.Document?.url && (
                <div className="sm-field">
                  <label>Attached Document</label>
                  <div className="sm-view-doc">
                    <HiOutlinePaperClip />
                    <span>{viewItem.Document.name || "Document"}</span>
                    <a
                      href={`${config.BASE_URL}${viewItem.Document.url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="sm-view-doc-link"
                    >
                      View File
                    </a>
                  </div>
                </div>
              )}

              <div className="sm-row">
                <div className="sm-field">
                  <label>Created</label>
                  <p className="sm-value">
                    {viewItem.createdAt
                      ? new Date(viewItem.createdAt).toLocaleDateString()
                      : "\u2014"}
                  </p>
                </div>
                <div className="sm-field">
                  <label>Last Updated</label>
                  <p className="sm-value">
                    {viewItem.updatedAt
                      ? new Date(viewItem.updatedAt).toLocaleDateString()
                      : "\u2014"}
                  </p>
                </div>
              </div>
            </div>
            <div className="sm-modal-footer">
              <button
                type="button"
                className="sm-btn sm-btn-secondary"
                onClick={() => setViewItem(null)}
              >
                Close
              </button>
              {canEditSubject && (
                <button
                  type="button"
                  className="sm-btn sm-btn-primary"
                  onClick={() => {
                    setViewItem(null);
                    openEdit(viewItem);
                  }}
                >
                  <HiOutlinePencilSquare />
                  Edit
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="sm-modal-overlay" onClick={closeModal}>
          <div
            className="sm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="sm-modal-close"
              onClick={closeModal}
            >
              <HiOutlineXMark />
            </button>
            <div className="sm-modal-header">
              <h3>{editItem ? "Edit Subject" : "New Subject"}</h3>
            </div>
            <div className="sm-modal-body">
              <div className="sm-row">
                <div className="sm-field">
                  <label>Subject Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Data Structures"
                    value={form.subjectName}
                    onChange={(e) =>
                      setForm({ ...form, subjectName: e.target.value })
                    }
                  />
                </div>
                <div className="sm-field">
                  <label>Subject Code *</label>
                  <input
                    type="text"
                    placeholder="e.g. SUB301"
                    value={form.SubjectCode}
                    onChange={(e) =>
                      setForm({ ...form, SubjectCode: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="sm-row">
                <div className="sm-field">
                  <label>Type *</label>
                  <select
                    value={form.Type}
                    onChange={(e) =>
                      setForm({ ...form, Type: e.target.value })
                    }
                  >
                    {TYPE_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm-field">
                  <label>Semester *</label>
                  <select
                    value={form.semester}
                    onChange={(e) =>
                      setForm({ ...form, semester: e.target.value })
                    }
                  >
                    <option value="">Select semester</option>
                    {SEMESTER_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm-row">
                <div className="sm-field">
                  <label>Course *</label>
                  {formLoading ? (
                    <div className="sm-field-skeleton" />
                  ) : (
                    <select
                      value={form.course}
                      onChange={(e) =>
                        setForm({ ...form, course: e.target.value })
                      }
                    >
                      <option value="">Select course</option>
                      {filteredCourses.map((c) => (
                        <option key={c.documentId} value={c.documentId}>
                          {c.courseName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="sm-field">
                  <label>Department</label>
                  <input
                    type="text"
                    value={faculty?.department?.deptName || ""}
                    disabled
                  />
                </div>
              </div>

              <div className="sm-row">
                <div className="sm-field">
                  <label>Assigned Faculty</label>
                  {formLoading ? (
                    <div className="sm-field-skeleton" />
                  ) : (
                    <select
                      value={form.facultyMember}
                      onChange={(e) =>
                        setForm({ ...form, facultyMember: e.target.value })
                      }
                    >
                      <option value="">Select faculty</option>
                      {facultyList.map((f) => (
                        <option key={f.documentId} value={f.documentId}>
                          {f.Name}{f.designation ? ` (${f.designation})` : ""}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="sm-field" />
              </div>

              <div className="sm-field">
                <label>Subject Document</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip"
                  onChange={handleFileChange}
                />
                {docPreview && (
                  <div className="sm-file-preview">
                    {docFile ? (
                      <span className="sm-file-name">{docFile.name}</span>
                    ) : existingDocName ? (
                      <a
                        href={docPreview}
                        target="_blank"
                        rel="noreferrer"
                        className="sm-file-name sm-file-link"
                      >
                        {existingDocName}
                      </a>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
            <div className="sm-modal-footer">
              <button
                type="button"
                className="sm-btn sm-btn-secondary"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="sm-btn sm-btn-primary"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving..." : editItem ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

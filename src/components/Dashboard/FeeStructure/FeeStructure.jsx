import { useState, useEffect, useMemo } from "react";
import { examApi } from "../../../services/examService";
import toast from "react-hot-toast";
import {
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineAcademicCap,
  HiOutlineBanknotes,
  HiOutlineCurrencyDollar,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineXMark,
} from "react-icons/hi2";
import "./FeeStructure.css";

const PAGE_SIZE = 7;

const STUDENT_CATEGORIES = [
  "Open", "OBC", "SC", "ST", "VJNT", "NT", "SBC", "EWS", "TFWS", "Other"
];

const FEE_FIELDS = [
  { key: "reimbursementAmount", label: "Reimbursement Amount" },
  { key: "examFee", label: "Exam Fee" },
  { key: "developmentFee", label: "Development Fee" },
  { key: "labBreakageFee", label: "Lab Breakage Fee" },
  { key: "libraryFee", label: "Library Fee" },
  { key: "gymkhanaFee", label: "Gymkhana Fee" },
];

export default function FeeStructure({ faculty }) {
  const [feeStructures, setFeeStructures] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showBaseModal, setShowBaseModal] = useState(false);
  const [baseForm, setBaseForm] = useState({ course: "", baseFeeAmount: "" });
  const [filterCourse, setFilterCourse] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({
    studnetCategory: "",
    reimbursementAmount: "",
    examFee: "",
    developmentFee: "",
    labBreakageFee: "",
    libraryFee: "",
    gymkhanaFee: "",
    academicYear: "",
    course: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fsRes, coursesRes] = await Promise.all([
        examApi.getFeeStructures(),
        examApi.getCourses(),
      ]);

      let allCourses = coursesRes?.data || [];

      if (faculty?.department?.documentId) {
        allCourses = allCourses.filter(
          (c) => c.department?.documentId === faculty.department.documentId
        );
      }

      const courseIds = new Set(allCourses.map((c) => c.documentId));

      setCourses(allCourses);
      setFeeStructures(
        (fsRes?.data || []).filter((fs) => courseIds.has(fs.course?.documentId))
      );
    } catch {
      toast.error("Failed to load fee structures");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      studnetCategory: "",
      reimbursementAmount: "",
      examFee: "",
      developmentFee: "",
      labBreakageFee: "",
      libraryFee: "",
      gymkhanaFee: "",
      academicYear: "",
      course: "",
    });
    setEditing(null);
  };

  const openCreate = () => {
    resetForm();
    setShowModal(true);
  };

  const openEdit = (fs) => {
    setForm({
      studnetCategory: fs.studnetCategory || "",
      reimbursementAmount: fs.reimbursementAmount ?? "",
      examFee: fs.examFee ?? "",
      developmentFee: fs.developmentFee ?? "",
      labBreakageFee: fs.labBreakageFee ?? "",
      libraryFee: fs.libraryFee ?? "",
      gymkhanaFee: fs.gymkhanaFee ?? "",
      academicYear: fs.academicYear || "",
      course: fs.course?.documentId || fs.course || "",
    });
    setEditing(fs.documentId);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      studnetCategory: form.studnetCategory,
      reimbursementAmount: parseFloat(form.reimbursementAmount) || 0,
      examFee: parseFloat(form.examFee) || 0,
      developmentFee: parseFloat(form.developmentFee) || 0,
      labBreakageFee: parseFloat(form.labBreakageFee) || 0,
      libraryFee: parseFloat(form.libraryFee) || 0,
      gymkhanaFee: parseFloat(form.gymkhanaFee) || 0,
      academicYear: form.academicYear,
      course: form.course,
    };

    const res = editing
      ? await examApi.updateFeeStructure(editing, payload)
      : await examApi.createFeeStructure(payload);

    if (res?.error) {
      toast.error(res.error.message);
      return;
    }

    toast.success(editing ? "Fee structure updated" : "Fee structure created");
    setShowModal(false);
    resetForm();
    loadData();
  };

  const handleDelete = async (documentId) => {
    if (!window.confirm("Delete this fee structure?")) return;
    const res = await examApi.deleteFeeStructure(documentId);
    if (res?.error) {
      toast.error(res.error.message);
      return;
    }
    toast.success("Fee structure deleted");
    loadData();
  };

  const totalFee = (fs) => {
    const remaining = (fs.course?.baseFeeAmount || 0) - (fs.reimbursementAmount || 0);
    return remaining + (fs.examFee || 0) + (fs.developmentFee || 0) + (fs.labBreakageFee || 0) + (fs.libraryFee || 0) + (fs.gymkhanaFee || 0);
  };

  const openBaseModal = () => {
    setBaseForm({ course: "", baseFeeAmount: "" });
    setShowBaseModal(true);
  };

  const handleBaseCourseChange = (courseId) => {
    const course = courses.find((c) => (c.documentId || c.id) === courseId);
    setBaseForm({
      course: courseId,
      baseFeeAmount: course?.baseFeeAmount ?? "",
    });
  };

  const handleSaveBaseFee = async (e) => {
    e.preventDefault();
    if (!baseForm.course) {
      toast.error("Select a course");
      return;
    }
    const amount = parseFloat(baseForm.baseFeeAmount);
    if (isNaN(amount) || amount < 0) {
      toast.error("Enter a valid base fee amount");
      return;
    }
    const res = await examApi.updateCourseBaseFee(baseForm.course, amount);
    if (res?.error) {
      toast.error(res.error.message);
      return;
    }
    toast.success("Base fee amount saved");
    setShowBaseModal(false);
    loadData();
  };

  const courseMap = {};
  courses.forEach((c) => { courseMap[c.documentId] = c.courseName; });
  courses.forEach((c) => { courseMap[c.id] = c.courseName; });

  const filtered = useMemo(() => {
    let result = feeStructures;
    if (filterCourse !== "all") {
      result = result.filter((fs) => (fs.course?.documentId || fs.course) === filterCourse);
    }
    if (filterCategory !== "all") {
      result = result.filter((fs) => fs.studnetCategory === filterCategory);
    }
    return result;
  }, [feeStructures, filterCourse, filterCategory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  if (loading) {
    return (
      <div className="fs-page">
        <div className="fs-loading"><div className="fs-spinner" /><p>Loading fee structures...</p></div>
      </div>
    );
  }

  return (
    <div className="fs-page">
      <div className="fs-header">
        <div className="fs-header-left">
          <HiOutlineBanknotes />
          <h2>Fee Structure</h2>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="fs-btn fs-btn-create" onClick={openCreate}>
            <span className="fs-btn-create-icon"><HiOutlinePlus /></span>
            <span className="fs-btn-create-text">Add Fee Structure</span>
          </button>
          <button className="fs-btn fs-btn-primary" onClick={openBaseModal}>
            <HiOutlineCurrencyDollar /> Set Base Amount
          </button>
        </div>
      </div>

      <div className="fs-filters">
        <div className="fs-filter-group">
          <label>Course</label>
          <select value={filterCourse} onChange={handleFilterChange(setFilterCourse)}>
            <option value="all">All Courses</option>
            {courses.map((c) => (
              <option key={c.documentId || c.id} value={c.documentId || c.id}>
                {c.courseName}
              </option>
            ))}
          </select>
        </div>
        <div className="fs-filter-group">
          <label>Category</label>
          <select value={filterCategory} onChange={handleFilterChange(setFilterCategory)}>
            <option value="all">All Categories</option>
            {STUDENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="fs-filter-info">
          {filtered.length} record(s)
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="fs-empty">
          <HiOutlineAcademicCap />
          <p>No fee structures found.</p>
        </div>
      ) : (
        <>
          <div className="fs-table-wrapper">
            <table className="fs-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Category</th>
                  <th>Base Fee</th>
                  <th>Reimbursement</th>
                  {FEE_FIELDS.slice(1).map((f) => (
                    <th key={f.key}>{f.label}</th>
                  ))}
                  <th>Academic Year</th>
                  <th>Total Payable</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((fs) => {
                  const cName = fs.course?.courseName || courseMap[fs.course] || "—";
                  const bFee = fs.course?.baseFeeAmount ?? 0;
                  return (
                    <tr key={fs.id || fs.documentId}>
                      <td>{cName}</td>
                      <td><span className="fs-badge">{fs.studnetCategory || "—"}</span></td>
                      <td>{bFee}</td>
                      <td>{fs.reimbursementAmount ?? 0}</td>
                      {FEE_FIELDS.slice(1).map((f) => (
                        <td key={f.key}>{fs[f.key] ?? 0}</td>
                      ))}
                      <td>{fs.academicYear || "—"}</td>
                      <td><strong>{totalFee(fs)}</strong></td>
                      <td>
                        <div className="fs-actions">
                          <button className="fs-btn-icon" onClick={() => openEdit(fs)} title="Edit">
                            <HiOutlinePencilSquare />
                          </button>
                          <button className="fs-btn-icon fs-btn-icon--danger" onClick={() => handleDelete(fs.documentId)} title="Delete">
                            <HiOutlineTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="fs-pagination">
              <button
                className="fs-btn fs-btn-secondary"
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
              >
                <HiOutlineChevronLeft /> Prev
              </button>
              <span className="fs-page-info">
                Page {safePage} of {totalPages}
              </span>
              <button
                className="fs-btn fs-btn-secondary"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
              >
                Next <HiOutlineChevronRight />
              </button>
            </div>
          )}
        </>
      )}

      {/* Fee Structure Modal */}
      {showModal && (
        <div className="fs-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="fs-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fs-modal-header">
              <h3>{editing ? "Edit Fee Structure" : "Add Fee Structure"}</h3>
              <button className="fs-btn-icon" onClick={() => { setShowModal(false); resetForm(); }}>
                <HiOutlineXMark />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="fs-modal-body fs-form">
              <div className="fs-form-group">
                <label>Course *</label>
                <select
                  required
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                >
                  <option value="">Select course</option>
                  {courses.map((c) => (
                    <option key={c.documentId || c.id} value={c.documentId || c.id}>
                      {c.courseName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="fs-form-group">
                <label>Student Category *</label>
                <select
                  required
                  value={form.studnetCategory}
                  onChange={(e) => setForm({ ...form, studnetCategory: e.target.value })}
                >
                  <option value="">Select category</option>
                  {STUDENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="fs-form-group">
                <label>Academic Year *</label>
                <input
                  required
                  type="text"
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  placeholder="e.g. 2025-26"
                />
              </div>

              <div className="fs-form-group">
                <label>Reimbursement Amount</label>
                <input
                  type="number"
                  min="0"
                  value={form.reimbursementAmount}
                  onChange={(e) => setForm({ ...form, reimbursementAmount: e.target.value })}
                  placeholder="0"
                />
              </div>

              {FEE_FIELDS.slice(1).map((f) => (
                <div className="fs-form-group" key={f.key}>
                  <label>{f.label}</label>
                  <input
                    type="number"
                    min="0"
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    placeholder="0"
                  />
                </div>
              ))}

              <div className="fs-form-actions">
                <button type="button" className="fs-btn fs-btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>
                  Cancel
                </button>
                <button type="submit" className="fs-btn fs-btn-primary">
                  {editing ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Base Amount Modal */}
      {showBaseModal && (
        <div className="fs-modal-overlay" onClick={() => setShowBaseModal(false)}>
          <div className="fs-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fs-modal-header">
              <h3>Set Base Fee Amount</h3>
              <button className="fs-btn-icon" onClick={() => setShowBaseModal(false)}>
                <HiOutlineXMark />
              </button>
            </div>
            <form onSubmit={handleSaveBaseFee} className="fs-modal-body fs-form">
              <div className="fs-form-group">
                <label>Course *</label>
                <select
                  required
                  value={baseForm.course}
                  onChange={(e) => handleBaseCourseChange(e.target.value)}
                >
                  <option value="">Select course</option>
                  {courses.map((c) => (
                    <option key={c.documentId || c.id} value={c.documentId || c.id}>
                      {c.courseName} {c.baseFeeAmount != null ? `(Current: ₹${c.baseFeeAmount})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="fs-form-group">
                <label>Base Fee Amount (₹) *</label>
                <input
                  required
                  type="number"
                  min="0"
                  value={baseForm.baseFeeAmount}
                  onChange={(e) => setBaseForm({ ...baseForm, baseFeeAmount: e.target.value })}
                  placeholder="Enter base fee amount"
                />
              </div>
              <div className="fs-form-actions">
                <button type="button" className="fs-btn fs-btn-secondary" onClick={() => setShowBaseModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="fs-btn fs-btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

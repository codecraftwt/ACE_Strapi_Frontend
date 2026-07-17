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
  HiOutlineUserGroup,
  HiOutlineUser,
  HiOutlineBuildingOffice2,
  HiOutlineBriefcase,
} from "react-icons/hi2";
import config from "../../../config";
import usePermissions from "../../../hooks/usePermissions";
import "./FacultyManagement.css";

const DESIGNATIONS = ["HOD", "Professor", "Associate Professor", "Assistant Professor", "Lecturer"];
const PER_PAGE = 10;

const formatDateDisplay = (dateStr) => {
  if (!dateStr) return "\u2014";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return dateStr;
  }
};

export default function FacultyManagement({ faculty }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDesignation, setFilterDesignation] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);

  const [departments, setDepartments] = useState([]);
  const [deptSubjects, setDeptSubjects] = useState([]);
  const [formLoading, setFormLoading] = useState(true);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const [form, setForm] = useState({
    Name: "",
    Email: "",
    Phone: "",
    Address: "",
    qualification: "",
    Joining_date: "",
    Exprience: "",
    department: "",
    designation: "Professor",
    subjects: [],
  });

  const { canCreate, canUpdate, canDelete } = usePermissions();
  const canCreateFaculty = canCreate("api::faculty");
  const canEditFaculty = canUpdate("api::faculty");
  const canDelFaculty = canDelete("api::faculty");

  const deptDocId = faculty?.department?.documentId;

  const fetchFaculty = useCallback(async () => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/faculties?populate[department]=true&populate[Profile_photo]=true&populate[subjects]=true&filters[department][documentId][$eq]=${deptDocId}&sort[0]=createdAt:desc`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setItems(res?.data?.data || []);
    } catch (err) {
      console.error("Fetch faculty error:", err);
      toast.error("Failed to load faculty.");
    } finally {
      setLoading(false);
    }
  }, [deptDocId]);

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await axios.get(`${config.BASE_URL}/api/departments`);
      setDepartments(res?.data?.data || []);
    } catch {
      toast.error("Unable to load departments.");
    }
  }, []);

  const fetchDeptSubjects = useCallback(async () => {
    if (!deptDocId) return;
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/subjects?filters[department][documentId][$eq]=${deptDocId}&sort[0]=semester:asc&sort[1]=subjectName:asc`
      );
      setDeptSubjects(res?.data?.data || []);
    } catch {
      toast.error("Unable to load subjects.");
    }
  }, [deptDocId]);

  useEffect(() => {
    fetchFaculty();
    fetchDeptSubjects();
    fetchDepartments().finally(() => setFormLoading(false));
  }, [fetchFaculty, fetchDepartments, fetchDeptSubjects]);

  useEffect(() => {
    setPage(1);
  }, [search, filterDesignation]);

  const resetForm = () => {
    setForm({
      Name: "",
      Email: "",
      Phone: "",
    Address: "",
      qualification: "",
      Joining_date: "",
      Exprience: "",
      department: deptDocId || "",
      designation: "Professor",
      subjects: [],
    });
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const openCreate = () => {
    resetForm();
    setEditItem(null);
    setShowModal(true);
  };

  const openEdit = (item) => {
    setForm({
      Name: item.Name || "",
      Email: item.Email || "",
      Phone: item.Phone ?? "",
      Address: item.Address || "",
      qualification: item.qualification || "",
      Joining_date: item.Joining_date || "",
      Exprience: item.Exprience ?? "",
      department: item.department?.documentId || deptDocId || "",
      designation: item.designation || "Professor",
      subjects: (item.subjects || []).map((s) => s.documentId),
    });
    if (item.Profile_photo?.[0]?.url) {
      setPhotoPreview(`${config.BASE_URL}${item.Profile_photo[0].url}`);
    } else {
      setPhotoPreview(null);
    }
    setPhotoFile(null);
    setEditItem(item);
    setShowModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const uploadPhoto = async (token) => {
    if (!photoFile) return null;
    const fd = new FormData();
    fd.append("files", photoFile);
    try {
      const res = await axios.post(`${config.BASE_URL}/api/upload`, fd, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });
      return res.data?.[0]?.id || null;
    } catch {
      toast.error("Photo upload failed.");
      return null;
    }
  };

  const handleSave = async () => {
    if (!form.Name.trim()) { toast.error("Name is required."); return; }
    if (!form.Email.trim()) { toast.error("Email is required."); return; }

    const token = localStorage.getItem("jwt");
    if (!token) return;

    setSaving(true);
    try {
      let photoId = null;
      if (photoFile) {
        photoId = await uploadPhoto(token);
        if (photoFile && !photoId) { setSaving(false); return; }
      }

      const payload = {
        Name: form.Name.trim(),
        Email: form.Email.trim(),
        Phone: form.Phone ? Number(form.Phone) : null,
        Address: form.Address.trim(),
        qualification: form.qualification.trim(),
        Joining_date: form.Joining_date || null,
        Exprience: form.Exprience ? Number(form.Exprience) : null,
        designation: form.designation,
        department: form.department || deptDocId,
        subjects: { connect: form.subjects || [] },
      };

      if (photoId) {
        payload.Profile_photo = { connect: [photoId] };
      }

      if (editItem) {
        await axios.put(
          `${config.BASE_URL}/api/faculties/${editItem.documentId}`,
          { data: payload },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Faculty updated.");
      } else {
        await axios.post(
          `${config.BASE_URL}/api/faculties`,
          { data: payload },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Faculty added.");
      }

      setShowModal(false);
      fetchFaculty();
    } catch (err) {
      console.error("Save faculty error:", err);
      toast.error(err.response?.data?.error?.message || "Failed to save faculty.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Remove faculty member "${item.Name}"?`)) return;
    const token = localStorage.getItem("jwt");
    if (!token) return;

    try {
      await axios.delete(
        `${config.BASE_URL}/api/faculties/${item.documentId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Faculty removed.");
      fetchFaculty();
    } catch (err) {
      console.error("Delete faculty error:", err);
      toast.error("Failed to delete faculty member.");
    }
  };

  const designationSet = useMemo(() => {
    const s = new Set(items.map((i) => i.designation).filter(Boolean));
    return ["All", ...Array.from(s)];
  }, [items]);

  const filtered = useMemo(() => {
    let list = items;
    if (filterDesignation !== "All") {
      list = list.filter((i) => i.designation === filterDesignation);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          (i.Name || "").toLowerCase().includes(q) ||
          (i.Email || "").toLowerCase().includes(q) ||
          (i.qualification || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [items, filterDesignation, search]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paged = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return filtered.slice(start, start + PER_PAGE);
  }, [filtered, page]);

  const summary = useMemo(() => ({
    total: items.length,
    designations: new Set(items.map((i) => i.designation).filter(Boolean)).size,
    experienced: items.filter((i) => (i.Exprience || 0) >= 5).length,
  }), [items]);

  const renderPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages.map((p, idx) =>
      p === "..." ? (
        <span key={`e${idx}`} className="fm-page-ellipsis">...</span>
      ) : (
        <button
          key={p}
          className={`fm-page-btn ${page === p ? "fm-page-btn-active" : ""}`}
          onClick={() => setPage(p)}
        >
          {p}
        </button>
      )
    );
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
  };

  const renderMobileCard = (item) => (
    <div key={item.documentId} className="fm-mobile-card">
      <div className="fm-mobile-card-header">
        {item.Profile_photo?.[0]?.url ? (
          <img
            src={`${config.BASE_URL}${item.Profile_photo[0].url}`}
            alt={item.Name}
            className="fm-avatar"
          />
        ) : (
          <div className="fm-avatar-placeholder">{getInitials(item.Name)}</div>
        )}
        <div className="fm-mobile-card-info">
          <h4>{item.Name}</h4>
          <p>{item.Phone ?? "\u2014"}</p>
        </div>
      </div>
      <div className="fm-mobile-card-row">
        <span>Subjects</span>
        <span>
          {item.subjects?.length > 0
            ? item.subjects.map((s) => s.subjectName).join(", ")
            : "\u2014"}
        </span>
      </div>
      <div className="fm-mobile-card-row">
        <span>Experience</span>
        <span>{item.Exprience != null ? `${item.Exprience} yrs` : "\u2014"}</span>
      </div>
      <div className="fm-mobile-card-actions">
        <button className="fm-action-btn fm-action-btn-view" title="View" onClick={() => setViewItem(item)}>
          <HiOutlineEye />
        </button>
        {canEditFaculty && (
          <button className="fm-action-btn fm-action-btn-edit" title="Edit" onClick={() => openEdit(item)}>
            <HiOutlinePencilSquare />
          </button>
        )}
        {canDelFaculty && (
          <button className="fm-action-btn fm-action-btn-delete" title="Delete" onClick={() => handleDelete(item)}>
            <HiOutlineTrash />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="fm-page">
      <div className="fm-header">
        <div>
          <div className="fm-kicker">Faculty Management</div>
          <h2>Faculty Members</h2>
          <p className="fm-subtitle">Manage faculty records for your department.</p>
        </div>
        {canCreateFaculty && (
          <button className="fm-btn fm-btn-primary" onClick={openCreate}>
            <HiOutlinePlus /> Add Faculty
          </button>
        )}
      </div>

      <div className="fm-summary">
        <div className="fm-summary-card">
          <div className="fm-summary-icon fm-summary-icon-blue"><HiOutlineUserGroup /></div>
          <div>
            <div className="fm-summary-value">{summary.total}</div>
            <div className="fm-summary-label">Total Faculty</div>
          </div>
        </div>
        <div className="fm-summary-card">
          <div className="fm-summary-icon fm-summary-icon-green"><HiOutlineBriefcase /></div>
          <div>
            <div className="fm-summary-value">{summary.designations}</div>
            <div className="fm-summary-label">Designations</div>
          </div>
        </div>
        <div className="fm-summary-card">
          <div className="fm-summary-icon fm-summary-icon-purple"><HiOutlineBuildingOffice2 /></div>
          <div>
            <div className="fm-summary-value">{summary.experienced}</div>
            <div className="fm-summary-label">5+ Years Exp.</div>
          </div>
        </div>
      </div>

      <div className="fm-filters">
        <div className="fm-search-wrap">
          <HiOutlineMagnifyingGlass />
          <input
            className="fm-search"
            placeholder="Search by name, email, qualification..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="fm-filter-chips">
          {designationSet.map((d) => (
            <button
              key={d}
              className={`fm-chip ${filterDesignation === d ? "fm-chip-active" : ""}`}
              onClick={() => setFilterDesignation(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="fm-loading">
          <div className="fm-spinner" />
          <p style={{ color: "var(--fd-text-secondary, #6b7280)", margin: 0 }}>Loading faculty...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="fm-table-wrap">
          <div className="fm-empty">
            <div className="fm-empty-icon"><HiOutlineUserGroup /></div>
            <h3>No Faculty Found</h3>
            <p>{search || filterDesignation !== "All" ? "Try adjusting your filters." : "No faculty members in your department yet."}</p>
          </div>
        </div>
      ) : (
        <>
          <div className="fm-table-wrap">
            <div className="fm-table-scroll">
              <table className="fm-table">
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Subjects</th>
                    <th>Experience</th>
                    <th style={{ width: 100 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((item) => (
                    <tr key={item.documentId}>
                      <td>
                        {item.Profile_photo?.[0]?.url ? (
                          <img
                            src={`${config.BASE_URL}${item.Profile_photo[0].url}`}
                            alt={item.Name}
                            className="fm-avatar"
                          />
                        ) : (
                          <div className="fm-avatar-placeholder">{getInitials(item.Name)}</div>
                        )}
                      </td>
                      <td>
                        <div className="fm-name-text">{item.Name}</div>
                      </td>
                      <td>{item.Phone ?? "\u2014"}</td>
                      <td>
                        {item.subjects?.length > 0 ? (
                          <div className="fm-subjects-list">
                            {item.subjects.map((s) => (
                              <span key={s.documentId} className="fm-subject-tag">
                                {s.subjectName}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: "var(--fd-text-secondary, #9ca3af)", fontSize: 12 }}>No subjects assigned</span>
                        )}
                      </td>
                      <td>{item.Exprience != null ? `${item.Exprience} yrs` : "\u2014"}</td>
                      <td>
                        <div className="fm-actions">
                          <button className="fm-action-btn fm-action-btn-view" title="View" onClick={() => setViewItem(item)}>
                            <HiOutlineEye />
                          </button>
                          {canEditFaculty && (
                            <button className="fm-action-btn fm-action-btn-edit" title="Edit" onClick={() => openEdit(item)}>
                              <HiOutlinePencilSquare />
                            </button>
                          )}
                          {canDelFaculty && (
                            <button className="fm-action-btn fm-action-btn-delete" title="Delete" onClick={() => handleDelete(item)}>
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
            {totalPages > 1 && (
              <div className="fm-pagination">
                <span className="fm-pagination-info">
                  Showing {((page - 1) * PER_PAGE) + 1} to {Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
                </span>
                <div className="fm-pagination-controls">
                  <button className="fm-page-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    ‹
                  </button>
                  {renderPageNumbers()}
                  <button className="fm-page-btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                    ›
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="fm-mobile-cards">
            {paged.map(renderMobileCard)}
            {totalPages > 1 && (
              <div className="fm-pagination">
                <span className="fm-pagination-info">
                  Page {page} of {totalPages}
                </span>
                <div className="fm-pagination-controls">
                  <button className="fm-page-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    ‹
                  </button>
                  {renderPageNumbers()}
                  <button className="fm-page-btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                    ›
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {showModal && (
        <div className="fm-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="fm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fm-modal-header">
              <h3>{editItem ? "Edit Faculty" : "Add Faculty"}</h3>
              <button className="fm-modal-close" onClick={() => setShowModal(false)}><HiOutlineXMark /></button>
            </div>
            <div className="fm-modal-body">
              <div className="fm-form-grid">
                <div className="fm-form-group">
                  <label>Full Name *</label>
                  <input name="Name" value={form.Name} onChange={handleFormChange} placeholder="e.g. Dr. Smith" />
                </div>
                <div className="fm-form-group">
                  <label>Email *</label>
                  <input name="Email" type="email" value={form.Email} onChange={handleFormChange} placeholder="faculty@college.edu" />
                </div>
                <div className="fm-form-group">
                  <label>Phone</label>
                  <input name="Phone" type="number" value={form.Phone} onChange={handleFormChange} placeholder="9876543210" />
                </div>
                <div className="fm-form-group">
                  <label>Designation</label>
                  <select name="designation" value={form.designation} onChange={handleFormChange}>
                    {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="fm-form-group">
                  <label>Qualification</label>
                  <input name="qualification" value={form.qualification} onChange={handleFormChange} placeholder="Ph.D, M.Tech, etc." />
                </div>
                <div className="fm-form-group">
                  <label>Experience (years)</label>
                  <input name="Exprience" type="number" min="0" value={form.Exprience} onChange={handleFormChange} placeholder="0" />
                </div>
                <div className="fm-form-group">
                  <label>Joining Date</label>
                  <input name="Joining_date" type="date" value={form.Joining_date} onChange={handleFormChange} />
                </div>
                <div className="fm-form-group">
                  <label>Profile Photo</label>
                  <div className="fm-photo-upload">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Preview" className="fm-photo-preview" />
                    ) : (
                      <div className="fm-photo-placeholder"><HiOutlineUser /></div>
                    )}
                    <div className="fm-photo-input">
                      <label htmlFor="fm-photo-input">
                        <HiOutlinePencilSquare /> Choose
                      </label>
                      <input
                        id="fm-photo-input"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                      />
                      {photoFile && <div className="fm-photo-name">{photoFile.name}</div>}
                    </div>
                  </div>
                </div>
                <div className="fm-form-group fm-form-full">
                  <label>Address</label>
                  <textarea name="Address" rows="2" value={form.Address} onChange={handleFormChange} placeholder="Full address..." />
                </div>
                <div className="fm-form-group fm-form-full">
                  <label>Assign Subjects</label>
                  {formLoading ? (
                    <div className="fm-field-skeleton" />
                  ) : deptSubjects.length === 0 ? (
                    <p style={{ margin: 0, fontSize: 12, color: "var(--fd-text-secondary, #9ca3af)" }}>No subjects available for this department.</p>
                  ) : (
                    <div className="fm-subjects-checkbox-grid">
                      {deptSubjects.map((s) => {
                        const checked = form.subjects.includes(s.documentId);
                        return (
                          <label key={s.documentId} className={`fm-subject-checkbox ${checked ? "fm-subject-checkbox--checked" : ""}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                setForm((prev) => ({
                                  ...prev,
                                  subjects: checked
                                    ? prev.subjects.filter((id) => id !== s.documentId)
                                    : [...prev.subjects, s.documentId],
                                }));
                              }}
                            />
                            <span className="fm-subject-checkbox-name">{s.subjectName}</span>
                            <span className="fm-subject-checkbox-code">{s.SubjectCode}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  {form.subjects.length > 0 && (
                    <p className="fm-subject-count">{form.subjects.length} subject(s) selected</p>
                  )}
                </div>
              </div>
            </div>
            <div className="fm-modal-footer">
              <button className="fm-btn fm-btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="fm-btn fm-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : editItem ? "Update" : "Add Faculty"}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewItem && (
        <div className="fm-modal-overlay" onClick={() => setViewItem(null)}>
          <div className="fm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fm-modal-header">
              <h3>Faculty Details</h3>
              <button className="fm-modal-close" onClick={() => setViewItem(null)}><HiOutlineXMark /></button>
            </div>
            <div className="fm-modal-body">
              <div className="fm-view-grid">
                <div className="fm-view-field fm-view-field-full" style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8 }}>
                  {viewItem.Profile_photo?.[0]?.url ? (
                    <img src={`${config.BASE_URL}${viewItem.Profile_photo[0].url}`} alt={viewItem.Name} className="fm-view-photo" />
                  ) : (
                    <div className="fm-avatar-placeholder" style={{ width: 80, height: 80, fontSize: 28 }}>{getInitials(viewItem.Name)}</div>
                  )}
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "var(--fd-text, #111827)" }}>{viewItem.Name}</div>
                    <div style={{ fontSize: 13, color: "var(--fd-text-secondary, #6b7280)" }}>{viewItem.Email}</div>
                  </div>
                </div>
                <div className="fm-view-field">
                  <span className="fm-view-label">Phone</span>
                  <span className="fm-view-value">{viewItem.Phone ?? "\u2014"}</span>
                </div>
                <div className="fm-view-field">
                  <span className="fm-view-label">Designation</span>
                  <span className={`fm-badge ${getDesignationBadge(viewItem.designation)}`}>{viewItem.designation || "\u2014"}</span>
                </div>
                <div className="fm-view-field">
                  <span className="fm-view-label">Qualification</span>
                  <span className="fm-view-value">{viewItem.qualification || "\u2014"}</span>
                </div>
                <div className="fm-view-field">
                  <span className="fm-view-label">Experience</span>
                  <span className="fm-view-value">{viewItem.Exprience != null ? `${viewItem.Exprience} years` : "\u2014"}</span>
                </div>
                <div className="fm-view-field">
                  <span className="fm-view-label">Joining Date</span>
                  <span className="fm-view-value">{formatDateDisplay(viewItem.Joining_date)}</span>
                </div>
                <div className="fm-view-field">
                  <span className="fm-view-label">Department</span>
                  <span className="fm-view-value">{viewItem.department?.deptName || "\u2014"}</span>
                </div>
                <div className="fm-view-field fm-view-field-full">
                  <span className="fm-view-label">Address</span>
                  <span className="fm-view-value">{viewItem.Address || "\u2014"}</span>
                </div>
              </div>
            </div>
            <div className="fm-modal-footer">
              <button className="fm-btn fm-btn-secondary" onClick={() => setViewItem(null)}>Close</button>
              {canEditFaculty && (
                <button className="fm-btn fm-btn-primary" onClick={() => { setViewItem(null); openEdit(viewItem); }}>
                  <HiOutlinePencilSquare /> Edit
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getDesignationBadge(d) {
  switch (d) {
    case "HOD": return "fm-badge-purple";
    case "Professor": return "fm-badge-blue";
    case "Associate Professor": return "fm-badge-green";
    default: return "fm-badge-gray";
  }
}

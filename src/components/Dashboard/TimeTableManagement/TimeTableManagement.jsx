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
  HiOutlineCalendarDays,
  HiOutlineDocumentText,
  HiOutlineClock,
  HiOutlinePhoto,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from "react-icons/hi2";
import config from "../../../config";
import usePermissions from "../../../hooks/usePermissions";
import "./TimeTableManagement.css";

const SEMESTER_OPTIONS = [
  "Semester 1", "Semester 2", "Semester 3", "Semester 4",
  "Semester 5", "Semester 6", "Semester 7", "Semester 8",
];

export default function TimeTableManagement({ faculty }) {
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

  const [form, setForm] = useState({ title: "", Semister: "" });
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [existingImgName, setExistingImgName] = useState("");

  const { canCreate, canUpdate, canDelete } = usePermissions();
  const canCreateTT = canCreate("api::time-table");
  const canEditTT = canUpdate("api::time-table");
  const canDelTT = canDelete("api::time-table");

  const deptDocId = faculty?.department?.documentId;

  const fetchItems = useCallback(async () => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) { setLoading(false); return; }
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/time-tables` +
          `?populate[department]=true` +
          `&populate[img]=true` +
          `&filters[department][documentId][$eq]=${deptDocId}` +
          `&sort[0]=Semister:asc`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setItems(res?.data?.data || []);
    } catch {
      toast.error("Failed to load timetables.");
    } finally {
      setLoading(false);
    }
  }, [deptDocId]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  useEffect(() => { setPage(1); }, [search, filterSemester, filterCourse]);

  const filtered = useMemo(() => {
    let result = items;
    if (filterSemester !== "all") {
      result = result.filter((i) => i.Semister === filterSemester);
    }
    if (filterCourse !== "all") {
      result = result.filter((i) => i.title?.toLowerCase().includes(filterCourse.toLowerCase()));
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          (i.title || "").toLowerCase().includes(q) ||
          (i.Semister || "").toLowerCase().includes(q)
      );
    }
    return result;
  }, [items, search, filterSemester, filterCourse]);

  const PAGE_SIZE = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const summary = useMemo(() => {
    const total = items.length;
    const semesters = new Set(items.map((i) => i.Semister).filter(Boolean)).size;
    const withImg = items.filter((i) => i.img?.url).length;
    return { total, semesters, withImg };
  }, [items]);

  const uniqueSemesters = useMemo(
    () =>
      [...new Set(items.map((i) => i.Semister).filter(Boolean))].sort((a, b) => {
        return parseInt(a.replace(/\D/g, ""), 10) - parseInt(b.replace(/\D/g, ""), 10);
      }),
    [items]
  );

  const openCreate = () => {
    if (!canCreateTT) { toast.error("No permission to create timetables."); return; }
    setEditItem(null);
    setForm({ title: "", Semister: "" });
    setImgFile(null); setImgPreview(null); setExistingImgName("");
    setShowModal(true);
  };

  const openEdit = (item) => {
    if (!canEditTT) { toast.error("No permission to edit timetables."); return; }
    setEditItem(item);
    setForm({ title: item.title || "", Semister: item.Semister || "" });
    setImgFile(null); setImgPreview(null); setExistingImgName("");
    if (item.img?.url) {
      setImgPreview(`${config.BASE_URL}${item.img.url}`);
      setExistingImgName(item.img.name || "");
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false); setEditItem(null);
    setImgFile(null); setImgPreview(null); setExistingImgName("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { toast.error("Image must be under 10MB."); return; }
      setImgFile(file);
      setImgPreview(URL.createObjectURL(file));
      setExistingImgName("");
    }
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error("Title is required."); return; }
    if (!form.Semister) { toast.error("Semester is required."); return; }
    const token = localStorage.getItem("jwt");
    if (!token) { toast.error("Session expired."); return; }

    setSaving(true);
    try {
      let imageId = null;
      if (imgFile) {
        const fd = new FormData();
        fd.append("files", imgFile);
        const res = await axios.post(`${config.BASE_URL}/api/upload`, fd, {
          headers: { Authorization: `Bearer ${token}` },
        });
        imageId = res?.data?.[0]?.id;
      }

      const payload = {
        title: form.title.trim(),
        Semister: form.Semister,
        department: { connect: [deptDocId] },
        ...(imageId ? { img: imageId } : {}),
      };

      if (editItem) {
        await axios.put(
          `${config.BASE_URL}/api/time-tables/${editItem.documentId || editItem.id}`,
          { data: payload },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Timetable updated.");
      } else {
        await axios.post(`${config.BASE_URL}/api/time-tables`, { data: payload }, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Timetable created.");
      }
      closeModal();
      fetchItems();
    } catch (err) {
      const errorMsg = err.response?.data?.error?.message;
      if (err.response?.status === 403) {
        toast.error("No permission. Contact admin.");
      } else {
        toast.error(errorMsg || "Something went wrong.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title || "Timetable"}"?`)) return;
    const token = localStorage.getItem("jwt");
    if (!token) return;
    try {
      await axios.delete(`${config.BASE_URL}/api/time-tables/${item.documentId || item.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Timetable deleted.");
      fetchItems();
    } catch {
      toast.error("Failed to delete.");
    }
  };

  if (loading) {
    return (
      <div className="sm-page">
        <div className="sm-loader">
          <div className="sm-spinner" />
          <p>Loading timetables...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sm-page">
      <div className="sm-header">
        <div>
          <span className="sm-kicker">Academic Panel</span>
          <h2>Timetable Management</h2>
          <p className="sm-subtitle">
            Create and manage department timetables and schedule images.
          </p>
        </div>
        {canCreateTT && (
          <button type="button" className="sm-btn sm-btn-primary" onClick={openCreate}>
            <HiOutlinePlus /> New Timetable
          </button>
        )}
      </div>

      <div className="sm-summary">
        <div className="sm-summary-card">
          <HiOutlineCalendarDays />
          <div><span>Total</span><strong>{summary.total}</strong></div>
        </div>
        <div className="sm-summary-card sm-summary-semesters">
          <HiOutlineClock />
          <div><span>Semesters</span><strong>{summary.semesters}</strong></div>
        </div>
        <div className="sm-summary-card sm-summary-docs">
          <HiOutlinePhoto />
          <div><span>With Image</span><strong>{summary.withImg}</strong></div>
        </div>
      </div>

      {uniqueSemesters.length > 1 && (
        <div className="sm-status-tabs">
          <button
            className={`sm-status-tab ${filterSemester === "all" ? "is-active" : ""}`}
            onClick={() => setFilterSemester("all")}
          >All</button>
          {uniqueSemesters.map((s) => (
            <button
              key={s}
              className={`sm-status-tab ${filterSemester === s ? "is-active" : ""}`}
              onClick={() => setFilterSemester(s)}
            >{s}</button>
          ))}
        </div>
      )}

      <div className="sm-toolbar">
        <div className="sm-toolbar-left">
          <div className="sm-search">
            <HiOutlineMagnifyingGlass />
            <input
              type="text"
              placeholder="Search by title or semester..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="sm-filter-pill">
          <HiOutlineFunnel />
          <span>{filtered.length} of {items.length}</span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="sm-empty">
          <HiOutlineDocumentText />
          <h4>No timetables found</h4>
          <p>
            {search || filterSemester !== "all"
              ? "No timetables match your search or filter."
              : "No timetables yet. Click 'New Timetable' to add one."}
          </p>
        </div>
      ) : (
        <div className="sm-table-wrap">
          <table className="sm-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Semester</th>
                <th>Image</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((item) => (
                <tr key={item.documentId || item.id}>
                  <td className="sm-name">{item.title || "\u2014"}</td>
                  <td className="sm-semester-cell">
                    <HiOutlineClock className="sm-semester-icon" />
                    {item.Semister || "\u2014"}
                  </td>
                  <td>
                    {item.img?.url ? (
                      <div className="sm-tt-thumb-wrap">
                        <img
                          src={`${config.BASE_URL}${item.img.url}`}
                          alt={item.img.name || "Timetable"}
                          className="sm-tt-thumb"
                        />
                      </div>
                    ) : (
                      <span className="sm-no-img">No image</span>
                    )}
                  </td>
                  <td>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : "\u2014"}
                  </td>
                  <td>
                    <div className="sm-actions">
                      <button
                        type="button"
                        className="sm-action-btn sm-action-view"
                        onClick={() => setViewItem(item)}
                        title="View"
                      ><HiOutlineEye /></button>
                      {canEditTT && (
                        <button
                          type="button"
                          className="sm-action-btn sm-action-edit"
                          onClick={() => openEdit(item)}
                          title="Edit"
                        ><HiOutlinePencilSquare /></button>
                      )}
                      {canDelTT && (
                        <button
                          type="button"
                          className="sm-action-btn sm-action-delete"
                          onClick={() => handleDelete(item)}
                          title="Delete"
                        ><HiOutlineTrash /></button>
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
          <span className="sm-pagination-info">Page {safePage} of {totalPages}</span>
          <div className="sm-pagination-btns">
            <button
              type="button"
              className="sm-btn sm-btn-secondary sm-btn-page"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            ><HiOutlineChevronLeft /> Prev</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => {
                if (totalPages <= 7) return true;
                if (p === 1 || p === totalPages) return true;
                if (Math.abs(p - safePage) <= 1) return true;
                return false;
              })
              .reduce((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, idx) =>
                p === "..." ? (
                  <span key={`dots-${idx}`} className="sm-pagination-dots">...</span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    className={`sm-btn sm-btn-page ${safePage === p ? "sm-btn-page--active" : ""}`}
                    onClick={() => setPage(p)}
                  >{p}</button>
                )
              )}
            <button
              type="button"
              className="sm-btn sm-btn-secondary sm-btn-page"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >Next <HiOutlineChevronRight /></button>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewItem && (
        <div className="sm-modal-overlay" onClick={() => setViewItem(null)}>
          <div className="sm-modal sm-modal-view" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sm-modal-close" onClick={() => setViewItem(null)}>
              <HiOutlineXMark />
            </button>
            <div className="sm-modal-header">
              <h3>Timetable Details</h3>
            </div>
            <div className="sm-modal-body">
              <div className="sm-row">
                <div className="sm-field">
                  <label>Title</label>
                  <p className="sm-value">{viewItem.title || "\u2014"}</p>
                </div>
                <div className="sm-field">
                  <label>Semester</label>
                  <p className="sm-value">{viewItem.Semister || "\u2014"}</p>
                </div>
              </div>
              <div className="sm-field">
                <label>Department</label>
                <p className="sm-value">{viewItem.department?.deptName || "\u2014"}</p>
              </div>
              {viewItem.img?.url && (
                <div className="sm-field">
                  <label>Timetable Image</label>
                  <div className="sm-tt-preview">
                    <img
                      src={`${config.BASE_URL}${viewItem.img.url}`}
                      alt={viewItem.img.name || "Timetable"}
                      className="sm-tt-preview-img"
                    />
                  </div>
                </div>
              )}
              <div className="sm-row">
                <div className="sm-field">
                  <label>Created</label>
                  <p className="sm-value">
                    {viewItem.createdAt ? new Date(viewItem.createdAt).toLocaleDateString() : "\u2014"}
                  </p>
                </div>
                <div className="sm-field">
                  <label>Updated</label>
                  <p className="sm-value">
                    {viewItem.updatedAt ? new Date(viewItem.updatedAt).toLocaleDateString() : "\u2014"}
                  </p>
                </div>
              </div>
            </div>
            <div className="sm-modal-footer">
              <button type="button" className="sm-btn sm-btn-secondary" onClick={() => setViewItem(null)}>
                Close
              </button>
              {canEditTT && (
                <button
                  type="button"
                  className="sm-btn sm-btn-primary"
                  onClick={() => { setViewItem(null); openEdit(viewItem); }}
                ><HiOutlinePencilSquare /> Edit</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="sm-modal-overlay" onClick={closeModal}>
          <div className="sm-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sm-modal-close" onClick={closeModal}>
              <HiOutlineXMark />
            </button>
            <div className="sm-modal-header">
              <h3>{editItem ? "Edit Timetable" : "New Timetable"}</h3>
            </div>
            <div className="sm-modal-body">
              <div className="sm-field">
                <label>Title *</label>
                <input
                  type="text"
                  placeholder="e.g. B.Tech CSE 1 Year"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="sm-row">
                <div className="sm-field">
                  <label>Semester *</label>
                  <select
                    value={form.Semister}
                    onChange={(e) => setForm({ ...form, Semister: e.target.value })}
                  >
                    <option value="">Select semester</option>
                    {SEMESTER_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="sm-field">
                  <label>Department</label>
                  <input type="text" value={faculty?.department?.deptName || ""} disabled />
                </div>
              </div>
              <div className="sm-field">
                <label>Timetable Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                {imgPreview && (
                  <div className="sm-file-preview">
                    {imgFile ? (
                      <span className="sm-file-name">{imgFile.name}</span>
                    ) : existingImgName ? (
                      <a href={imgPreview} target="_blank" rel="noreferrer" className="sm-file-name sm-file-link">
                        {existingImgName}
                      </a>
                    ) : null}
                  </div>
                )}
                {imgPreview && (
                  <div className="sm-tt-form-preview">
                    <img src={imgPreview} alt="Preview" className="sm-tt-form-preview-img" />
                  </div>
                )}
              </div>
            </div>
            <div className="sm-modal-footer">
              <button type="button" className="sm-btn sm-btn-secondary" onClick={closeModal}>Cancel</button>
              <button type="button" className="sm-btn sm-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : editItem ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

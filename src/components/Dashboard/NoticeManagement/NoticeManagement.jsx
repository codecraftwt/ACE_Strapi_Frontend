import { useState, useEffect, useMemo } from "react";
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
  HiOutlineCheckCircle,
  HiOutlineNoSymbol,
  HiOutlinePaperClip,
} from "react-icons/hi2";
import config from "../../../config";
import usePermissions from "../../../hooks/usePermissions";
import "./NoticeManagement.css";

function extractBlocksText(blocks) {
  if (!blocks || !Array.isArray(blocks)) return "";
  return blocks.map((b) => b.children?.map((c) => c.text).join("") || "").join("\n");
}

function formatDate(dateStr) {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const NOTICE_TYPES = ["General", "Event", "Exam", "Admission", "Urgent", "Scholarship", "Holiday", "Result", "Circular"];

export default function NoticeManagement({ faculty }) {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [viewPdfUrl, setViewPdfUrl] = useState(null);

  const { canCreate, canUpdate, canDelete } = usePermissions();
  const canCreateNotice = canCreate("api::notice");
  const canEditNotice = canUpdate("api::notice");
  const canDelNotice = canDelete("api::notice");

  const [form, setForm] = useState({
    Title: "",
    Description: "",
    Type: "",
    isActive: true,
    noticeDate: "",
  });
  const [attachment, setAttachment] = useState(null);
  const [attachmentPreview, setAttachmentPreview] = useState(null);

  const deptDocId = faculty?.department?.documentId;
  const deptName = faculty?.department?.deptName || "\u2014";

  useEffect(() => {
    fetchNotices();
  }, [faculty]);

  const fetchNotices = async () => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/notices?populate=*&filters[department][documentId][$eq]=${deptDocId}&sort[0]=noticeDate:desc`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotices(res?.data?.data || []);
    } catch {
      toast.error("Failed to load notices.");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    if (!canCreateNotice) { toast.error("No permission to create."); return; }
    setEditItem(null);
    setForm({ Title: "", Description: "", Type: "", isActive: true, noticeDate: "" });
    setAttachment(null);
    setAttachmentPreview(null);
    setShowModal(true);
  };

  const openEdit = (notice) => {
    if (!canEditNotice) { toast.error("No permission to edit."); return; }
    setEditItem(notice);
    setForm({
      Title: notice.Title || "",
      Description: extractBlocksText(notice.Description),
      Type: notice.Type || "",
      isActive: notice.isActive ?? true,
      noticeDate: notice.noticeDate ? notice.noticeDate.split("T")[0] : "",
    });
    setAttachment(null);
    const attRaw = notice.Attachment;
    const att = Array.isArray(attRaw) ? attRaw[0] : attRaw;
    setAttachmentPreview(att?.url ? `${config.BASE_URL}${att.url}` : null);
    setShowModal(true);
  };

  const openView = (notice) => {
    setViewItem(notice);
    const att = Array.isArray(notice.Attachment) ? notice.Attachment[0] : notice.Attachment;
    if (att) {
      (async () => {
        try {
          const token = localStorage.getItem("jwt");
          const { data } = await axios.get(`${config.BASE_URL}${att.url}`, {
            responseType: "blob",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          setViewPdfUrl(URL.createObjectURL(data));
        } catch { setViewPdfUrl(null); }
      })();
    }
  };

  const closeView = () => {
    setViewItem(null);
    if (viewPdfUrl) { URL.revokeObjectURL(viewPdfUrl); setViewPdfUrl(null); }
  };

  useEffect(() => {
    return () => { if (viewPdfUrl) URL.revokeObjectURL(viewPdfUrl); };
  }, [viewPdfUrl]);

  const closeModal = () => { setShowModal(false); setEditItem(null); };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachment(file);
      setAttachmentPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (!form.Title.trim()) { toast.error("Title is required."); return; }
    if (!form.Type) { toast.error("Type is required."); return; }
    if (!form.noticeDate) { toast.error("Notice date is required."); return; }

    const token = localStorage.getItem("jwt");
    if (!token) { toast.error("Session expired."); return; }

    setSaving(true);
    try {
      let attachmentId = null;
      if (attachment) {
        const fd = new FormData();
        fd.append("files", attachment);
        const res = await axios.post(`${config.BASE_URL}/api/upload`, fd, {
          headers: { Authorization: `Bearer ${token}` },
        });
        attachmentId = res?.data?.[0]?.id;
      }

      const blocksDesc = form.Description
        ? [{ type: "paragraph", children: [{ type: "text", text: form.Description }] }]
        : null;

      const payload = {
        data: {
          Title: form.Title,
          Description: blocksDesc,
          Type: form.Type,
          isActive: form.isActive,
          noticeDate: form.noticeDate,
          department: { connect: [deptDocId] },
        },
      };
      if (attachmentId) payload.data.Attachment = attachmentId;

      if (editItem) {
        await axios.put(`${config.BASE_URL}/api/notices/${editItem.documentId || editItem.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Notice updated.");
      } else {
        await axios.post(`${config.BASE_URL}/api/notices`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Notice created.");
      }
      closeModal();
      fetchNotices();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (notice) => {
    if (!window.confirm(`Delete "${notice.Title || "Untitled"}"?`)) return;
    const token = localStorage.getItem("jwt");
    if (!token) return;
    try {
      await axios.delete(`${config.BASE_URL}/api/notices/${notice.documentId || notice.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Notice deleted.");
      fetchNotices();
    } catch {
      toast.error("Failed to delete.");
    }
  };

  const types = useMemo(
    () => (notices ? [...new Set(notices.map((n) => n.Type).filter(Boolean))] : []),
    [notices]
  );

  const filtered = useMemo(() => {
    let result = notices;
    if (filterType !== "all") result = result.filter((n) => n.Type === filterType);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (n) =>
          (n.Title || "").toLowerCase().includes(q) ||
          (n.Type || "").toLowerCase().includes(q) ||
          extractBlocksText(n.Description).toLowerCase().includes(q)
      );
    }
    return result;
  }, [notices, search, filterType]);

  if (loading) {
    return (
      <div className="nm-page">
        <div className="nm-loader"><div className="nm-spinner" /><p>Loading notices...</p></div>
      </div>
    );
  }

  return (
    <div className="nm-page">
      <div className="nm-header">
        <div>
          <span className="nm-kicker">Notice Board</span>
          <h2>Notice Management</h2>
          <p className="nm-subtitle">Create and manage department notices.</p>
        </div>
        {canCreateNotice && (
          <button type="button" className="nm-btn nm-btn-primary" onClick={openCreate}>
            <HiOutlinePlus /> New Notice
          </button>
        )}
      </div>

      {types.length > 1 && (
        <div className="nm-type-tabs">
          <button className={`nm-tab ${filterType === "all" ? "active" : ""}`} onClick={() => setFilterType("all")}>All</button>
          {types.map((t) => (
            <button key={t} className={`nm-tab ${filterType === t ? "active" : ""}`} onClick={() => setFilterType(t)}>{t}</button>
          ))}
        </div>
      )}

      <div className="nm-toolbar">
        <div className="nm-search">
          <HiOutlineMagnifyingGlass />
          <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="nm-count">{filtered.length} of {notices.length}</div>
      </div>

      <div className="nm-table-wrap">
        <table className="nm-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Type</th>
              <th>Status</th>
              <th>Attachment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="nm-empty-row">No notices found.</td></tr>
            ) : (
              filtered.map((notice) => (
                <tr key={notice.documentId || notice.id}>
                  <td className="nm-td-date">{notice.noticeDate ? formatDate(notice.noticeDate) : "\u2014"}</td>
                  <td className="nm-td-title">{notice.Title || "Untitled"}</td>
                  <td><span className={`nm-type nm-type-${(notice.Type || "general").toLowerCase()}`}>{notice.Type || "General"}</span></td>
                  <td>
                    <span className={`nm-status ${notice.isActive ? "nm-active" : "nm-inactive"}`}>
                      {notice.isActive ? <HiOutlineCheckCircle /> : <HiOutlineNoSymbol />}
                      {notice.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    {(() => {
                      const att = Array.isArray(notice.Attachment) ? notice.Attachment[0] : notice.Attachment;
                      return att ? <span className="nm-attach"><HiOutlinePaperClip /> {att.name}</span> : "\u2014";
                    })()}
                  </td>
                  <td>
                    <div className="nm-actions">
                      <button className="nm-act nm-act-view" onClick={() => openView(notice)} title="View"><HiOutlineEye /></button>
                      {canEditNotice && <button className="nm-act nm-act-edit" onClick={() => openEdit(notice)} title="Edit"><HiOutlinePencilSquare /></button>}
                      {canDelNotice && <button className="nm-act nm-act-delete" onClick={() => handleDelete(notice)} title="Delete"><HiOutlineTrash /></button>}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {viewItem && (
        <div className="nm-overlay" onClick={closeView}>
          <div className="nm-letter-modal" onClick={(e) => e.stopPropagation()}>
            <button className="nm-letter-close" onClick={closeView}><HiOutlineXMark /></button>

            <div className="nm-letter">
              <div className="nm-letter-header">
                <div className="nm-letter-emblem">
                  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="20" cy="20" r="18" stroke="#1e3a8a" strokeWidth="2" fill="#eff6ff"/>
                    <path d="M20 8 L20 32 M12 14 C12 14 16 10 20 10 C24 10 28 14 28 14" stroke="#1e3a8a" strokeWidth="1.5" fill="none"/>
                    <rect x="14" y="18" width="12" height="10" rx="1" stroke="#1e3a8a" strokeWidth="1.5" fill="none"/>
                    <path d="M17 22 L20 20 L23 22 L23 28 L17 28 Z" stroke="#1e3a8a" strokeWidth="1" fill="#dbeafe"/>
                  </svg>
                </div>
                <div className="nm-letter-college">
                  <span className="nm-letter-college-name">Arora COllege of Enginnering</span>
               
                </div>
              </div>

              <div className="nm-letter-stripe" />

              <div className="nm-letter-ref">
                
                <div className="nm-letter-ref-right">
                  <span className="nm-letter-ref-label">Date</span>
                  <span className="nm-letter-ref-val">{viewItem.noticeDate ? formatDate(viewItem.noticeDate) : "\u2014"}</span>
                </div>
              </div>

              <div className="nm-letter-subject">
                <span className="nm-letter-subject-label">Subject:</span>
                <span className="nm-letter-subject-text">{viewItem.Title || "Untitled Notice"}</span>
              </div>

              <div className="nm-letter-meta-row">
                <span className={`nm-type nm-type-${(viewItem.Type || "general").toLowerCase()}`}>{viewItem.Type || "General"}</span>
                <span className={`nm-letter-status ${viewItem.isActive ? "nm-letter-active" : "nm-letter-inactive"}`}>
                  {viewItem.isActive ? "Active" : "Inactive"}
                </span>
                {viewItem.department?.deptName && (
                  <span className="nm-letter-dept">{viewItem.department.deptName}</span>
                )}
              </div>

              <div className="nm-letter-body">
                <p className="nm-letter-greeting">To whom it may concern,</p>
                <div className="nm-letter-text">
                  {extractBlocksText(viewItem.Description) || "No description provided."}
                </div>
              </div>

              {(() => {
                const att = Array.isArray(viewItem.Attachment) ? viewItem.Attachment[0] : viewItem.Attachment;
                return att ? (
                  <div className="nm-letter-attachment">
                    <span className="nm-letter-att-label">Attachment:</span>
                    <div className="nm-letter-att-file">
                      <HiOutlinePaperClip />
                      <span>{att.name}</span>
                      <a href={`${config.BASE_URL}${att.url}`} target="_blank" rel="noreferrer" className="nm-letter-att-open">View File</a>
                    </div>
                  </div>
                ) : null;
              })()}

              {viewPdfUrl && (
                <div className="nm-letter-pdf">
                  <iframe src={viewPdfUrl} title="PDF Preview" className="nm-letter-pdf-frame" />
                </div>
              )}

              <div className="nm-letter-footer-line" />

              <div className="nm-letter-footer">
                <span>Issued by the  Arora COllege of Enginnering</span>
              </div>
            </div>

            <div className="nm-letter-actions">
              <button className="nm-btn nm-btn-secondary" onClick={closeView}>Close</button>
              {canEditNotice && (
                <button className="nm-btn nm-btn-primary" onClick={() => { closeView(); openEdit(viewItem); }}>
                  <HiOutlinePencilSquare /> Edit
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="nm-overlay" onClick={closeModal}>
          <div className="nm-modal" onClick={(e) => e.stopPropagation()}>
            <button className="nm-modal-close" onClick={closeModal}><HiOutlineXMark /></button>
            <div className="nm-modal-header">
              <h3>{editItem ? "Edit Notice" : "New Notice"}</h3>
            </div>
            <div className="nm-modal-body">
              <div className="nm-field">
                <label>Title *</label>
                <input type="text" placeholder="Notice title" value={form.Title} onChange={(e) => setForm({ ...form, Title: e.target.value })} />
              </div>
              <div className="nm-field">
                <label>Description</label>
                <textarea rows={4} placeholder="Notice description" value={form.Description} onChange={(e) => setForm({ ...form, Description: e.target.value })} />
              </div>
              <div className="nm-row">
                <div className="nm-field">
                  <label>Type *</label>
                  <select value={form.Type} onChange={(e) => setForm({ ...form, Type: e.target.value })}>
                    <option value="">Select type</option>
                    {NOTICE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="nm-field">
                  <label>Date *</label>
                  <input type="date" value={form.noticeDate} onChange={(e) => setForm({ ...form, noticeDate: e.target.value })} />
                </div>
              </div>
              <div className="nm-row">
                <div className="nm-field">
                  <label>Department</label>
                  <input type="text" value={deptName} disabled />
                </div>
                <div className="nm-field">
                  <label className="nm-check-label">
                    <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                    Active
                  </label>
                </div>
              </div>
              <div className="nm-field">
                <label>Attachment</label>
                <input type="file" onChange={handleFileChange} />
                {attachmentPreview && <div className="nm-attach-preview"><a href={attachmentPreview} target="_blank" rel="noreferrer">View file</a></div>}
              </div>
            </div>
            <div className="nm-modal-footer">
              <button className="nm-btn nm-btn-secondary" onClick={closeModal}>Cancel</button>
              <button className="nm-btn nm-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : editItem ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

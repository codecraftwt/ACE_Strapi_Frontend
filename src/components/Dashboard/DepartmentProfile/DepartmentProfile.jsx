import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlineBuildingLibrary,
  HiOutlineMapPin,
  HiOutlineUser,
  HiOutlinePhoto,
  HiOutlineClipboardDocumentList,
  HiOutlineBookOpen,
  HiOutlineAcademicCap,
  HiOutlineEnvelope,
  HiOutlineCheckCircle,
  HiOutlineXMark,
  HiOutlinePencilSquare,
  HiOutlineSparkles,
  HiOutlineLockClosed,
} from "react-icons/hi2";
import config from "../../../config";
import usePermissions from "../../../hooks/usePermissions";
import "./DepartmentProfile.css";

export default function DepartmentProfile({ faculty }) {
  const { canUpdate } = usePermissions();
  const canEdit = canUpdate("api::department");
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [form, setForm] = useState({
    deptName: "",
    location: "",
    HeadName: "",
    description: "",
    achievements: "",
    Department_vision: "",
    Department_mission: "",
  });

  const [galleryItems, setGalleryItems] = useState([]);
  const [showRelation, setShowRelation] = useState(null);
  const galleryInputId = "dp-gallery-input";

  const deptDocId = faculty?.department?.documentId;

  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) {
      setLoading(false);
      return;
    }
    fetchDepartment(token);
  }, [faculty]);

  const fetchDepartment = async (token) => {
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/departments/${deptDocId}?populate[courses]=true&populate[cutoffs]=true&populate[send_emails]=true&populate[headProfilePhoto]=true&populate[Photos]=true`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = res?.data?.data;
      if (data) {
        setDepartment(data);
        populateForm(data);
      }
    } catch (err) {
      console.error("Fetch department error:", err);
      toast.error("Failed to load department data.");
    } finally {
      setLoading(false);
    }
  };

  const extractBlocksText = (blocks) => {
    if (!blocks || !Array.isArray(blocks)) return "";
    return blocks.map((b) => b.children?.map((c) => c.text).join("") || "").join("\n");
  };

  const populateForm = (data) => {
    setForm({
      deptName: data.deptName || "",
      location: data.location || "",
      HeadName: data.HeadName || "",
      description: extractBlocksText(data.description),
      achievements: extractBlocksText(data.achievements),
      Department_vision: extractBlocksText(data.Department_vision),
      Department_mission: extractBlocksText(data.Department_mission),
    });
    setGalleryItems(
      (data.Photos || []).map((p) => ({
        id: p.id,
        url: p.url ? `${config.BASE_URL}${p.url}` : null,
        file: null,
      })).filter((item) => item.url)
    );
  };

  const toBlocks = (text) => {
    if (!text || !text.trim()) return null;
    return [{ type: "paragraph", children: [{ type: "text", text }] }];
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setGalleryItems((prev) => [
      ...prev,
      ...files.map((f) => ({
        id: null,
        url: URL.createObjectURL(f),
        file: f,
      })),
    ]);
    e.target.value = "";
  };

  const removeGalleryItem = (index) => {
    setGalleryItems((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadFile = async (file, token) => {
    const data = new FormData();
    data.append("files", file);
    const res = await axios.post(`${config.BASE_URL}/api/upload`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res?.data?.[0]?.id;
  };

  const handleSave = async () => {
    if (!form.deptName.trim()) {
      toast.error("Department name is required.");
      return;
    }
    setSaving(true);
    const token = localStorage.getItem("jwt");
    if (!token) {
      toast.error("Session expired.");
      setSaving(false);
      return;
    }

    try {
      const existingIds = galleryItems.filter((item) => item.file === null).map((item) => item.id);
      const newFiles = galleryItems.filter((item) => item.file !== null).map((item) => item.file);

      const newIds = [];
      for (const file of newFiles) {
        const id = await uploadFile(file, token);
        if (id) newIds.push(id);
      }

      const payload = {
        data: {
          deptName: form.deptName,
          location: form.location,
          HeadName: form.HeadName,
          description: toBlocks(form.description),
          achievements: toBlocks(form.achievements),
          Department_vision: toBlocks(form.Department_vision),
          Department_mission: toBlocks(form.Department_mission),
          Photos: [...existingIds, ...newIds],
        },
      };

      await axios.put(`${config.BASE_URL}/api/departments/${deptDocId}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Department updated successfully.");
      setEditMode(false);
      fetchDepartment(token);
    } catch (err) {
      const status = err.response?.status;
      if (status === 403) {
        toast.error("You do not have the permission to update the department. Contact the admin.");
      } else {
        const msg = err.response?.data?.error?.message || err.message;
        toast.error(`Failed to update department: ${msg}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    if (department) populateForm(department);
    setEditMode(false);
  };

  const relationData = showRelation
    ? department?.[showRelation] || []
    : null;

  const headPhotoUrl = department?.headProfilePhoto?.[0]?.url
    ? `${config.BASE_URL}${department.headProfilePhoto[0].url}`
    : null;

  if (loading) {
    return (
      <div className="dp-page">
        <div className="dp-loader">
          <div className="dp-spinner" />
          <p>Loading department...</p>
        </div>
      </div>
    );
  }

  if (!department) {
    return (
      <div className="dp-page">
        <div className="dp-empty">
          <HiOutlineBuildingLibrary />
          <h4>Department not found</h4>
          <p>Your department data is not available. Contact the admin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dp-page">
      <div className="dp-header">
        <div>
          <span className="dp-kicker">HOD Panel</span>
          <h2>Department Profile</h2>
          <p className="dp-subtitle">View and manage your department information.</p>
        </div>
        {!editMode ? (
          canEdit ? (
            <button type="button" className="dp-btn dp-btn-primary" onClick={() => setEditMode(true)}>
              <HiOutlinePencilSquare />
              Edit Department
            </button>
          ) : (
            <span className="dp-no-perm">Read-Only View</span>
          )
        ) : (
          <div className="dp-header-actions">
            <button type="button" className="dp-btn dp-btn-secondary" onClick={cancelEdit}>
              Cancel
            </button>
            <button type="button" className="dp-btn dp-btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <span className="dp-btn-spinner" />
                  Saving...
                </>
              ) : (
                <>
                  <HiOutlineCheckCircle />
                  Save Changes
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="dp-summary">
        <div className="dp-summary-card">
          <HiOutlineBuildingLibrary />
          <div>
            <span>Department</span>
            <strong>{department.deptName || "—"}</strong>
          </div>
        </div>
        <div className="dp-summary-card">
          <HiOutlineMapPin />
          <div>
            <span>Location</span>
            <strong>{department.location || "—"}</strong>
          </div>
        </div>
        <div className="dp-summary-card">
          <HiOutlineUser />
          <div>
            <span>Head of Department</span>
            <strong>{department.HeadName || "—"}</strong>
          </div>
        </div>
      </div>

      <div className="dp-body">
        <div className="dp-form-section">
          <h3>
            <HiOutlineBuildingLibrary />
            Basic Information
          </h3>
          <div className="dp-form-grid">
            <div className="dp-field">
              <label>Department Name</label>
              {editMode ? (
                <input
                  type="text"
                  value={form.deptName}
                  onChange={(e) => setForm({ ...form, deptName: e.target.value })}
                />
              ) : (
                <p className="dp-text-value">{department.deptName || "—"}</p>
              )}
            </div>
            <div className="dp-field">
              <label>Location</label>
              {editMode ? (
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              ) : (
                <p className="dp-text-value">{department.location || "—"}</p>
              )}
            </div>
            <div className="dp-field">
              <label>Head of Department</label>
              {editMode ? (
                <input
                  type="text"
                  value={form.HeadName}
                  onChange={(e) => setForm({ ...form, HeadName: e.target.value })}
                />
              ) : (
                <p className="dp-text-value">{department.HeadName || "—"}</p>
              )}
            </div>
          </div>
        </div>

        <div className="dp-form-section">
          <h3>
            <HiOutlineBookOpen />
            Description & Achievements
          </h3>
          <div className="dp-form-rows">
            <div className="dp-field">
              <label>Description</label>
              {editMode ? (
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              ) : (
                <p className="dp-text-value">{extractBlocksText(department.description) || "—"}</p>
              )}
            </div>
            <div className="dp-field">
              <label>Achievements</label>
              {editMode ? (
                <textarea
                  rows={4}
                  value={form.achievements}
                  onChange={(e) => setForm({ ...form, achievements: e.target.value })}
                />
              ) : (
                <p className="dp-text-value">{extractBlocksText(department.achievements) || "—"}</p>
              )}
            </div>
          </div>
        </div>

        <div className="dp-form-section">
          <h3>
            <HiOutlineSparkles />
            Vision & Mission
          </h3>
          <div className="dp-form-rows">
            <div className="dp-field">
              <label>Vision</label>
              {editMode ? (
                <textarea
                  rows={4}
                  value={form.Department_vision}
                  onChange={(e) => setForm({ ...form, Department_vision: e.target.value })}
                />
              ) : (
                <p className="dp-text-value">{extractBlocksText(department.Department_vision) || "—"}</p>
              )}
            </div>
            <div className="dp-field">
              <label>Mission</label>
              {editMode ? (
                <textarea
                  rows={4}
                  value={form.Department_mission}
                  onChange={(e) => setForm({ ...form, Department_mission: e.target.value })}
                />
              ) : (
                <p className="dp-text-value">{extractBlocksText(department.Department_mission) || "—"}</p>
              )}
            </div>
          </div>
        </div>

        <div className="dp-form-section">
          <h3>
            <HiOutlinePhoto />
            Photos
          </h3>

          <div className="dp-field">
            <label>Head of Department</label>
            <div className="dp-admin-managed">
              <HiOutlineLockClosed />
              <span>Managed by Strapi admin only</span>
            </div>
            {headPhotoUrl ? (
              <div className="dp-photo-preview">
                <img src={headPhotoUrl} alt="Head of Department" />
              </div>
            ) : (
              <p className="dp-text-value">No photo</p>
            )}
          </div>

          <div className="dp-field">
            <label>Department Gallery</label>
            {editMode && (
              <div className="dp-upload-row">
                <label htmlFor={galleryInputId} className="dp-btn dp-btn-upload">
                  Add Photos
                </label>
                <input
                  id={galleryInputId}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: "none" }}
                  onChange={handleGalleryChange}
                />
              </div>
            )}
            {galleryItems.length > 0 ? (
              <div className="dp-gallery-grid">
                {galleryItems.map((item, i) => (
                  <div className="dp-gallery-item" key={`${item.id || "new"}-${i}`}>
                    {item.url && <img src={item.url} alt={`Gallery ${i + 1}`} />}
                    {editMode && (
                      <button
                        type="button"
                        className="dp-gallery-remove"
                        onClick={() => removeGalleryItem(i)}
                      >
                        <HiOutlineXMark />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="dp-text-value">No photos</p>
            )}
          </div>
        </div>

        <div className="dp-form-section">
          <h3>
            <HiOutlineAcademicCap />
            Related Information
          </h3>
          <div className="dp-relation-links">
            {["courses", "cutoffs", "send_emails"].map((key) => {
              const items = department?.[key] || [];
              return (
                <button
                  type="button"
                  key={key}
                  className={`dp-relation-link ${showRelation === key ? "is-active" : ""}`}
                  onClick={() => setShowRelation(showRelation === key ? null : key)}
                >
                  {key === "courses" && <HiOutlineBookOpen />}
                  {key === "cutoffs" && <HiOutlineClipboardDocumentList />}
                  {key === "send_emails" && <HiOutlineEnvelope />}
                  <span>{key.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}</span>
                  <span className="dp-relation-count">{items.length}</span>
                </button>
              );
            })}
          </div>

          {showRelation && (
            <div className="dp-relation-list">
              {relationData && relationData.length > 0 ? (
                relationData.map((item) => (
                  <div className="dp-relation-item" key={item.documentId || item.id}>
                    <div className="dp-relation-item-icon">
                      {showRelation === "courses" && <HiOutlineAcademicCap />}
                      {showRelation === "cutoffs" && <HiOutlineClipboardDocumentList />}
                      {showRelation === "send_emails" && <HiOutlineEnvelope />}
                    </div>
                    <div className="dp-relation-item-info">
                      {showRelation === "courses" && (
                        <strong>{item.courseName || item.Name || "—"}</strong>
                      )}
                      {showRelation === "cutoffs" && (
                        <strong>{item.Year || item.name || "—"}</strong>
                      )}
                      {showRelation === "send_emails" && (
                        <strong>{item.Title || item.subject || "—"}</strong>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="dp-empty-text">No {showRelation.replace("_", " ")} found.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

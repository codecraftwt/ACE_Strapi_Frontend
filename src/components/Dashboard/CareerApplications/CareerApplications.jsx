import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineBriefcase,
  HiOutlineAcademicCap,
  HiOutlineDocumentArrowDown,
  HiOutlineBuildingLibrary,
  HiOutlineMapPin,
  HiOutlineMagnifyingGlass,
} from "react-icons/hi2";
import config from "../../../config";
import "./CareerApplications.css";

export default function CareerApplications({ faculty }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const deptDocId = faculty?.department?.documentId;

  useEffect(() => {
    if (!deptDocId) {
      setLoading(false);
      return;
    }
    fetchApplications();
  }, [faculty]);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("jwt");
      const res = await axios.get(
        `${config.BASE_URL}/api/careers?populate=*&filters[department][documentId][$eq]=${deptDocId}&sort[0]=createdAt:desc`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setApplications(res?.data?.data || []);
    } catch {
      toast.error("Failed to load applications.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = applications.filter((app) => {
    const d = app;
    const q = search.toLowerCase();
    return (
      d.fullName?.toLowerCase().includes(q) ||
      d.email?.toLowerCase().includes(q) ||
      d.mobile?.includes(q) ||
      d.appliedPost?.toLowerCase().includes(q)
    );
  });

  const resumeUrl = (app) => {
    return app.Resume?.url ? `${config.BASE_URL}${app.Resume.url}` : null;
  };

  if (loading) {
    return (
      <div className="fd-career-page">
        <div className="fd-loading" style={{ minHeight: 200 }}>
          <div className="fd-spinner" />
          <p>Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fd-career-page">
      <div className="fd-page-header">
        <div>
          <span className="fd-page-kicker">Faculty Panel</span>
          <h2>Career Applications</h2>
          <p className="subtitle">
            Applications received for department: {faculty?.department?.deptName || "—"}
          </p>
        </div>
      </div>

      <div className="fd-career-toolbar">
        <div className="fd-career-search">
          <HiOutlineMagnifyingGlass />
          <input
            type="text"
            placeholder="Search by name, email, mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="fd-career-count">
          Total: <strong>{filtered.length}</strong>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="fd-career-empty">
          <HiOutlineBriefcase />
          <p>{search ? "No matching applications found." : "No applications received yet."}</p>
        </div>
      ) : (
        <div className="fd-career-table-wrap">
          <div className="fd-career-table-header">
            <span>Applicant</span>
            <span>Contact</span>
            <span>Post</span>
            <span>Qualification</span>
            <span>Resume</span>
          </div>
          <div className="fd-career-table-body">
            {filtered.map((app) => (
              <div
                key={app.documentId || app.id}
                className={`fd-career-row ${selected?.documentId === app.documentId ? "is-selected" : ""}`}
                onClick={() => setSelected(selected?.documentId === app.documentId ? null : app)}
              >
                <div className="fd-career-cell fd-career-cell-name">
                  <div className="fd-career-avatar">
                    {app.fullName?.charAt(0) || "?"}
                  </div>
                  <div>
                    <strong>{app.fullName || "—"}</strong>
                    {app.address && (
                      <span><HiOutlineMapPin /> {app.address}</span>
                    )}
                  </div>
                </div>
                <div className="fd-career-cell fd-career-cell-contact">
                  <span><HiOutlineEnvelope /> {app.email || "—"}</span>
                  <span><HiOutlinePhone /> {app.mobile || "—"}</span>
                </div>
                <div className="fd-career-cell">
                  <span className="fd-career-badge">{app.appliedPost || "—"}</span>
                </div>
                <div className="fd-career-cell">
                  <span><HiOutlineAcademicCap /> {app.Qalification || "—"}</span>
                </div>
                <div className="fd-career-cell fd-career-cell-action">
                  {resumeUrl(app) ? (
                    <a
                      href={resumeUrl(app)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fd-career-resume-btn"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <HiOutlineDocumentArrowDown />
                      View Resume
                    </a>
                  ) : (
                    <span className="fd-career-no-resume">No Resume</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selected && (
        <>
          <div className="fd-career-modal-overlay" onClick={() => setSelected(null)} />
          <div className="fd-career-modal">
            <div className="fd-career-modal-header">
              <h3>{selected.fullName}</h3>
              <button type="button" className="fd-career-modal-close" onClick={() => setSelected(null)}>
                &times;
              </button>
            </div>
            <div className="fd-career-modal-body">
              <div className="fd-career-modal-row">
                <HiOutlineEnvelope /> <span>Email:</span> {selected.email || "—"}
              </div>
              <div className="fd-career-modal-row">
                <HiOutlinePhone /> <span>Mobile:</span> {selected.mobile || "—"}
              </div>
              <div className="fd-career-modal-row">
                <HiOutlineBriefcase /> <span>Applied Post:</span> {selected.appliedPost || "—"}
              </div>
              <div className="fd-career-modal-row">
                <HiOutlineAcademicCap /> <span>Qualification:</span> {selected.Qalification || "—"}
              </div>
              <div className="fd-career-modal-row">
                <HiOutlineBuildingLibrary /> <span>Department:</span> {selected.department?.deptName || "—"}
              </div>
              <div className="fd-career-modal-row">
                <HiOutlineMapPin /> <span>Address:</span> {selected.address || "—"}
              </div>
              {resumeUrl(selected) && (
                <div className="fd-career-modal-row">
                  <HiOutlineDocumentArrowDown /> <span>Resume:</span>{" "}
                  <a href={resumeUrl(selected)} target="_blank" rel="noopener noreferrer" className="fd-career-resume-link">
                    View Resume
                  </a>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

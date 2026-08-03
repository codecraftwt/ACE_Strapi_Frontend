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
import { toAbsoluteUrl } from "../../../utils/media.js";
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
    return app.Resume?.url ? toAbsoluteUrl(app.Resume.url) : null;
  };

  if (loading) {
    return (
      <div className="ca-career-page">
        <div className="ca-career-loader" style={{ minHeight: 200 }}>
          <div className="ca-career-spinner" />
          <p>Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ca-career-page">
      <div className="ca-career-header">
        <div>
          <span className="ca-career-kicker">Faculty Panel</span>
          <h2>Career Applications</h2>
          <p className="ca-career-subtitle">
            Applications received for department: {faculty?.department?.deptName || "\u2014"}
          </p>
        </div>
      </div>

      <div className="ca-career-toolbar">
        <div className="ca-career-search">
          <HiOutlineMagnifyingGlass />
          <input
            type="text"
            placeholder="Search by name, email, mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="ca-career-count">
          Total: <strong>{filtered.length}</strong>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="ca-career-empty">
          <HiOutlineBriefcase />
          <p>{search ? "No matching applications found." : "No applications received yet."}</p>
        </div>
      ) : (
        <div className="ca-career-table-wrap">
          <div className="ca-career-table-header">
            <span>Applicant</span>
            <span>Contact</span>
            <span>Post</span>
            <span>Qualification</span>
            <span>Resume</span>
          </div>
          <div className="ca-career-table-body">
            {filtered.map((app) => (
              <div
                key={app.documentId || app.id}
                className={`ca-career-row ${selected?.documentId === app.documentId ? "is-selected" : ""}`}
                onClick={() => setSelected(selected?.documentId === app.documentId ? null : app)}
              >
                <div className="ca-career-cell ca-career-cell-name">
                  <div className="ca-career-avatar">
                    {app.fullName?.charAt(0) || "?"}
                  </div>
                  <div>
                    <strong>{app.fullName || "\u2014"}</strong>
                    {app.address && (
                      <span><HiOutlineMapPin /> {app.address}</span>
                    )}
                  </div>
                </div>
                <div className="ca-career-cell ca-career-cell-contact">
                  <span><HiOutlineEnvelope /> {app.email || "\u2014"}</span>
                  <span><HiOutlinePhone /> {app.mobile || "\u2014"}</span>
                </div>
                <div className="ca-career-cell">
                  <span className="ca-career-badge">{app.appliedPost || "\u2014"}</span>
                </div>
                <div className="ca-career-cell">
                  <span><HiOutlineAcademicCap /> {app.Qalification || "\u2014"}</span>
                </div>
                <div className="ca-career-cell ca-career-cell-action">
                  {resumeUrl(app) ? (
                    <a
                      href={resumeUrl(app)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ca-action-btn ca-action-view"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <HiOutlineDocumentArrowDown />
                      View Resume
                    </a>
                  ) : (
                    <span className="ca-career-no-resume">No Resume</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selected && (
        <>
          <div className="ca-career-modal-overlay" onClick={() => setSelected(null)} />
          <div className="ca-career-modal">
            <div className="ca-career-modal-header">
              <h3>{selected.fullName}</h3>
              <button type="button" className="ca-career-modal-close" onClick={() => setSelected(null)}>
                &times;
              </button>
            </div>
            <div className="ca-career-modal-body">
              <div className="ca-career-modal-row">
                <HiOutlineEnvelope /> <span>Email:</span> {selected.email || "\u2014"}
              </div>
              <div className="ca-career-modal-row">
                <HiOutlinePhone /> <span>Mobile:</span> {selected.mobile || "\u2014"}
              </div>
              <div className="ca-career-modal-row">
                <HiOutlineBriefcase /> <span>Applied Post:</span> {selected.appliedPost || "\u2014"}
              </div>
              <div className="ca-career-modal-row">
                <HiOutlineAcademicCap /> <span>Qualification:</span> {selected.Qalification || "\u2014"}
              </div>
              <div className="ca-career-modal-row">
                <HiOutlineBuildingLibrary /> <span>Department:</span> {selected.department?.deptName || "\u2014"}
              </div>
              <div className="ca-career-modal-row">
                <HiOutlineMapPin /> <span>Address:</span> {selected.address || "\u2014"}
              </div>
              {resumeUrl(selected) && (
                <div className="ca-career-modal-row">
                  <HiOutlineDocumentArrowDown /> <span>Resume:</span>{" "}
                  <a href={resumeUrl(selected)} target="_blank" rel="noopener noreferrer" className="ca-career-resume-link">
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

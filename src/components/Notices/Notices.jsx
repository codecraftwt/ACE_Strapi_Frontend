import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  HiOutlineFunnel,
  HiOutlineXMark,
  HiOutlinePaperClip,
  HiOutlineDocumentArrowDown,
  HiOutlineArrowDownTray,
  HiOutlineEye,
} from "react-icons/hi2";
import config from "../../config.js";
import { NoticesSkeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Notices.css";

function extractText(blocks) {
  if (!blocks || !Array.isArray(blocks)) return "";
  return blocks
    .filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter((c) => c.type === "text" && c.text.trim())
    .map((c) => c.text)
    .join(" ") || "";
}

function extractBlocks(blocks) {
  if (!blocks || !Array.isArray(blocks)) return "";
  return blocks.map((b) => {
    if (b.type === "paragraph") {
      return (b.children || []).map((c) => c.text || "").join("");
    }
    if (b.type === "heading") {
      const tag = b.level || 2;
      const text = (b.children || []).map((c) => c.text || "").join("");
      return text;
    }
    if (b.type === "list") {
      return (b.children || [])
        .map((li) => (li.children || []).map((c) => c.text || "").join(""))
        .join("\n");
    }
    return (b.children || []).map((c) => c.text || "").join("");
  }).join("\n");
}

function formatDate(dateStr) {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(0) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

export default function Notices() {
  const [notices, setNotices] = useState(null);
  const [filter, setFilter] = useState("all");
  const [pdfModal, setPdfModal] = useState(null);
  const [pdfBlobUrl, setPdfBlobUrl] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/notices?populate=*`
        );
        if (res.data?.length) {
          setNotices(
            res.data
              .filter((item) => item.isActive)
              .map((item) => ({
                id: item.id,
                title: item.Title || "",
                description: extractText(item.Description),
                rawDescription: item.Description,
                type: item.Type || "General",
                date: item.noticeDate || "",
                department: item.department?.deptName || "",
                attachment: (() => {
                  const att = Array.isArray(item.Attachment) ? item.Attachment[0] : item.Attachment;
                  return att ? { url: `${config.BASE_URL}${att.url}`, name: att.name, size: att.size } : null;
                })(),
              }))
          );
        } else {
          setNotices([]);
        }
      } catch {
        setNotices([]);
      }
    })();
  }, []);

  useEffect(() => {
    if (pdfModal) {
      document.body.style.overflow = "hidden";
      (async () => {
        try {
          const { data } = await axios.get(pdfModal.url, { responseType: "blob" });
          setPdfBlobUrl(URL.createObjectURL(data));
        } catch {
          setPdfBlobUrl(null);
        }
      })();
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
    };
  }, [pdfModal]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") { setPdfModal(null); setViewItem(null); } };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const types = useMemo(
    () => (notices ? [...new Set(notices.map((n) => n.type))] : []),
    [notices]
  );

  const filtered = useMemo(() => {
    if (!notices) return [];
    return filter === "all" ? notices : notices.filter((n) => n.type === filter);
  }, [notices, filter]);

  if (notices === null) return <NoticesSkeleton />;
  if (!notices.length)
    return (
      <section className="nt-section">
        <div className="container">
          <SectionHeading title="Notices" subtitle="Official announcements & updates" />
          <ComingSoon message="No notices available at this time." />
        </div>
      </section>
    );

  return (
    <>
      <section className="nt-section" id="notices">
        <div className="container">
          <SectionHeading title="Notices" subtitle="Official announcements & updates" />

          {types.length > 1 && (
            <div className="nt-filters">
              <HiOutlineFunnel />
              <button className={`nt-filter-btn ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>All</button>
              {types.map((t) => (
                <button key={t} className={`nt-filter-btn ${filter === t ? "active" : ""}`} onClick={() => setFilter(t)}>{t}</button>
              ))}
              {filter !== "all" && (
                <button className="nt-filter-clear" onClick={() => setFilter("all")}><HiOutlineXMark /></button>
              )}
            </div>
          )}

          <div className="nt-table-wrap">
            <table className="nt-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Attachment</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((notice) => (
                  <tr key={notice.id}>
                    <td className="nt-date">{notice.date ? formatDate(notice.date) : "\u2014"}</td>
                    <td className="nt-title">{notice.title}</td>
                    <td><span className={`nt-type nt-type-${notice.type.toLowerCase()}`}>{notice.type}</span></td>
                    <td className="nt-desc">{notice.description || "\u2014"}</td>
                    <td>
                      {notice.attachment ? (
                        <button className="nt-attach-btn" onClick={() => setPdfModal(notice.attachment)}>
                          <HiOutlinePaperClip /> View
                        </button>
                      ) : (
                        "\u2014"
                      )}
                    </td>
                    <td>
                      <button className="nt-view-btn" onClick={() => setViewItem(notice)} title="View Notice">
                        <HiOutlineEye /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!filtered.length && <p className="nt-empty">No notices found for this category.</p>}
        </div>
      </section>

      {viewItem && (
        <div className="pdf-overlay" onClick={() => setViewItem(null)}>
          <div className="nt-letter-modal" onClick={(e) => e.stopPropagation()}>
            <button className="nt-letter-close" onClick={() => setViewItem(null)}><HiOutlineXMark /></button>

            <div className="nt-letter">
              <div className="nt-letter-header">
                <div className="nt-letter-emblem">
                  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="20" cy="20" r="18" stroke="#1e3a8a" strokeWidth="2" fill="#eff6ff"/>
                    <path d="M20 8 L20 32 M12 14 C12 14 16 10 20 10 C24 10 28 14 28 14" stroke="#1e3a8a" strokeWidth="1.5" fill="none"/>
                    <rect x="14" y="18" width="12" height="10" rx="1" stroke="#1e3a8a" strokeWidth="1.5" fill="none"/>
                    <path d="M17 22 L20 20 L23 22 L23 28 L17 28 Z" stroke="#1e3a8a" strokeWidth="1" fill="#dbeafe"/>
                  </svg>
                </div>
                <div className="nt-letter-college">
                  <span className="nm-letter-college-name">Arora COllege of Enginnering</span>
                </div>
              </div>

              <div className="nt-letter-stripe" />

              <div className="nt-letter-ref">
                
                <div className="nt-letter-ref-right">
                  <span className="nt-letter-ref-label">Date</span>
                  <span className="nt-letter-ref-val">{viewItem.date ? formatDate(viewItem.date) : "\u2014"}</span>
                </div>
              </div>

              <div className="nt-letter-subject">
                <span className="nt-letter-subject-label">Subject:</span>
                <span className="nt-letter-subject-text">{viewItem.title || "Untitled Notice"}</span>
              </div>

              <div className="nt-letter-meta-row">
                <span className={`nt-type nt-type-${viewItem.type.toLowerCase()}`}>{viewItem.type}</span>
                {viewItem.department && (
                  <span className="nt-letter-dept">{viewItem.department}</span>
                )}
              </div>

              <div className="nt-letter-body">
                <p className="nt-letter-greeting">To whom it may concern,</p>
                <div className="nt-letter-text">
                  {extractBlocks(viewItem.rawDescription) || "No description provided."}
                </div>
              </div>

              {viewItem.attachment && (
                <div className="nt-letter-attachment">
                  <span className="nt-letter-att-label">Attachment:</span>
                  <div className="nt-letter-att-file">
                    <HiOutlinePaperClip />
                    <span>{viewItem.attachment.name}</span>
                    <button className="nt-letter-att-open" onClick={() => { setViewItem(null); setPdfModal(viewItem.attachment); }}>View File</button>
                  </div>
                </div>
              )}

              <div className="nt-letter-footer-line" />

              <div className="nt-letter-footer">
                <span>Issued by the  Arora COllege of Enginnering</span>
              </div>
            </div>

            <div className="nt-letter-actions">
              <button className="pdf-action-btn pdf-close" onClick={() => setViewItem(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {pdfModal && (
        <div className="pdf-overlay" onClick={() => setPdfModal(null)}>
          <div className="pdf-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pdf-modal-header">
              <span className="pdf-modal-title">{pdfModal.name}</span>
              <div className="pdf-modal-actions">
                <a href={pdfModal.url} download={pdfModal.name} className="pdf-action-btn" title="Download">
                  <HiOutlineArrowDownTray />
                </a>
                <button className="pdf-action-btn pdf-close" onClick={() => setPdfModal(null)}>
                  <HiOutlineXMark />
                </button>
              </div>
            </div>
            <div className="pdf-modal-body">
              {pdfBlobUrl ? (
                <iframe src={pdfBlobUrl} title={pdfModal.name} className="pdf-iframe" />
              ) : (
                <div className="pdf-loading"><span className="pdf-spinner" /> Loading...</div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

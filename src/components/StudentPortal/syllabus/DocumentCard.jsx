import {
  HiOutlineDocumentText,
  HiOutlineArrowDownTray,
  HiOutlineArrowTopRightOnSquare,
} from "react-icons/hi2";

export default function DocumentCard({ subject, baseUrl }) {
  const file = subject?.Document;
  if (!file?.url) return null;

  const ext = file.ext?.replace(".", "").toUpperCase() || "FILE";
  const size = file.size ? `${file.size} KB` : "";
  const fileUrl = `${baseUrl}${file.url}`;

  return (
    <div className="sy-doc-card">
      <div className="sy-doc-card-icon">
        <HiOutlineDocumentText />
      </div>
      <div className="sy-doc-card-info">
        <span className="sy-doc-card-title">
          {file.name || subject.subjectName || "Syllabus Document"}
        </span>
        <span className="sy-doc-card-desc">{subject.subjectName}</span>
        <div className="sy-doc-card-tags">
          <span className="sy-doc-tag">{ext}</span>
          {size && <span className="sy-doc-tag">{size}</span>}
        </div>
      </div>
      <div className="sy-doc-card-actions">
        <a
          className="sy-btn sy-btn--outline"
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <HiOutlineArrowTopRightOnSquare />
          View
        </a>
        <a
          className="sy-btn sy-btn--primary sy-btn--sm"
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          download={file.name || "document.pdf"}
        >
          <HiOutlineArrowDownTray />
          Download
        </a>
      </div>
    </div>
  );
}

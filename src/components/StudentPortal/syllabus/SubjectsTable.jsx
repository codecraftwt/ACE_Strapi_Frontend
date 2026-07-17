import {
  HiOutlineDocumentText,
  HiOutlineArrowDownTray,
  HiOutlineArrowTopRightOnSquare,
} from "react-icons/hi2";
import config from "../../../config";

export default function SubjectsTable({ subjects }) {
  if (!subjects?.length) {
    return (
      <div className="sy-table-card">
        <div className="sy-table-empty">
          <p>No subjects available for this semester.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sy-table-card">
      {/* Desktop Table */}
      <div className="sy-table-desktop">
        <table className="sy-table">
          <thead>
            <tr>
              <th className="sy-th-sr">Sr. No.</th>
              <th className="sy-th-name">Subject Name</th>
              <th className="sy-th-code">Subject Code</th>
              <th className="sy-th-type">Type</th>
              <th className="sy-th-doc">Document</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((sub, idx) => {
              const doc = sub.Document;
              const hasDoc = doc?.url;
              return (
                <tr key={sub.documentId || sub.id}>
                  <td className="sy-td-sr">{idx + 1}</td>
                  <td className="sy-td-name">{sub.subjectName}</td>
                  <td className="sy-td-code">
                    <span className="sy-code-tag">{sub.SubjectCode || "\u2014"}</span>
                  </td>
                  <td className="sy-td-type">
                    <span
                      className={`sy-type-tag ${
                        sub.Type === "Practical"
                          ? "sy-type-tag--practical"
                          : "sy-type-tag--theory"
                      }`}
                    >
                      {sub.Type || "Theory"}
                    </span>
                  </td>
                  <td className="sy-td-doc">
                    {hasDoc ? (
                      <div className="sy-doc-actions-inline">
                        <a
                          className="sy-btn sy-btn--outline sy-btn--xs"
                          href={`${config.BASE_URL}${doc.url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <HiOutlineArrowTopRightOnSquare />
                          View
                        </a>
                        <a
                          className="sy-btn sy-btn--primary sy-btn--xs"
                          href={`${config.BASE_URL}${doc.url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={doc.name || "document.pdf"}
                        >
                          <HiOutlineArrowDownTray />
                          Download
                        </a>
                      </div>
                    ) : (
                      <span className="sy-no-doc">\u2014</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="sy-table-mobile">
        {subjects.map((sub, idx) => {
          const doc = sub.Document;
          const hasDoc = doc?.url;
          return (
            <div className="sy-mobile-card" key={sub.documentId || sub.id}>
              <div className="sy-mobile-card-top">
                <span className="sy-mobile-sr">{idx + 1}.</span>
                <span className="sy-code-tag">{sub.SubjectCode || "\u2014"}</span>
                <span
                  className={`sy-type-tag ${
                    sub.Type === "Practical"
                      ? "sy-type-tag--practical"
                      : "sy-type-tag--theory"
                  }`}
                >
                  {sub.Type || "Theory"}
                </span>
              </div>
              <p className="sy-mobile-name">{sub.subjectName}</p>
              {hasDoc && (
                <div className="sy-mobile-doc-actions">
                  <a
                    className="sy-btn sy-btn--outline sy-btn--xs"
                    href={`${config.BASE_URL}${doc.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <HiOutlineDocumentText />
                    View
                  </a>
                  <a
                    className="sy-btn sy-btn--primary sy-btn--xs"
                    href={`${config.BASE_URL}${doc.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={doc.name || "document.pdf"}
                  >
                    <HiOutlineArrowDownTray />
                    Download
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

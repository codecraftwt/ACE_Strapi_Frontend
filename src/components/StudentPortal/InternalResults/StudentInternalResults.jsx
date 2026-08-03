import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
  PDFDownloadLink,
  PDFViewer,
} from "@react-pdf/renderer";
import {
  HiOutlineClipboardDocument,
  HiOutlineBell,
  HiOutlineCheckCircle,
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineArrowDownTray,
  HiOutlineXMark,
} from "react-icons/hi2";
import config from "../../../config";
import { toAbsoluteUrl } from "../../../utils/media.js";
import "./StudentInternalResults.css";
import "../HallTicket/StudentHallTicket.css";
import "../Results/StudentResults.css";

const PRIMARY = "#1a1a2e";
const SECONDARY = "#4a4a5a";
const BORDER = "#cccccc";
const WHITE = "#ffffff";

const pdfStyles = StyleSheet.create({
  page: { padding: 0, fontFamily: "Helvetica", backgroundColor: WHITE },
  pageBorder: {
    position: "absolute", top: 20, left: 20, right: 20, bottom: 20,
    borderWidth: 1, borderColor: PRIMARY, borderStyle: "solid",
  },
  body: { padding: "28 40 24" },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  logo: { width: 50, height: 50, objectFit: "contain" },
  logoFallback: {
    width: 50, height: 50, backgroundColor: PRIMARY, display: "flex",
    alignItems: "center", justifyContent: "center",
  },
  logoFallbackText: { color: WHITE, fontSize: 14, fontWeight: "bold", fontFamily: "Helvetica-Bold" },
  headerText: { flex: 1, marginLeft: 12 },
  collegeName: { fontSize: 14, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: PRIMARY, textAlign: "center", lineHeight: 1.2 },
  collegeSub: { fontSize: 8, color: SECONDARY, textAlign: "center", marginTop: 1 },
  headerSpacer: { width: 50 },
  divider: { height: 0.5, backgroundColor: PRIMARY, marginBottom: 6 },
  dividerDouble: { height: 3, backgroundColor: PRIMARY, marginBottom: 10, marginTop: 2 },
  title: {
    fontSize: 13, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: PRIMARY,
    textAlign: "center", marginBottom: 10, letterSpacing: 3, textTransform: "uppercase",
  },
  infoGrid: { flexDirection: "row", flexWrap: "wrap", marginBottom: 10, gap: 0 },
  infoBox: {
    width: "50%", paddingHorizontal: 8, paddingVertical: 5,
    borderBottomWidth: 0.3, borderBottomColor: BORDER, borderBottomStyle: "solid",
  },
  infoLabel: { fontSize: 6.5, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: SECONDARY, textTransform: "uppercase", letterSpacing: 0.8 },
  infoValue: { fontSize: 9, color: PRIMARY, marginTop: 1, fontWeight: "bold", fontFamily: "Helvetica-Bold" },
  section: { marginBottom: 10 },
  sectionTitle: {
    fontSize: 8, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: PRIMARY,
    letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6,
    paddingBottom: 3, borderBottomWidth: 1, borderBottomColor: PRIMARY, borderBottomStyle: "solid",
  },
  tableHeader: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: PRIMARY, borderBottomStyle: "solid" },
  tableHeaderText: { fontSize: 6, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: PRIMARY, padding: "4 5", textTransform: "uppercase", letterSpacing: 0.3 },
  tableRow: { flexDirection: "row", borderBottomWidth: 0.3, borderBottomColor: BORDER, borderBottomStyle: "solid" },
  tableRowLast: { flexDirection: "row" },
  tableCell: { fontSize: 7, color: PRIMARY, padding: "4 5", flex: 1 },
  tableCellBold: { fontSize: 7, color: PRIMARY, padding: "4 5", flex: 1, fontWeight: "bold", fontFamily: "Helvetica-Bold" },
  totalRow: {
    flexDirection: "row", borderTopWidth: 1, borderTopColor: PRIMARY, borderTopStyle: "solid",
    backgroundColor: "#f0f4ff",
  },
  totalCell: { fontSize: 7.5, color: PRIMARY, padding: "5 5", fontWeight: "bold", fontFamily: "Helvetica-Bold", flex: 1 },
  footer: {
    position: "absolute", bottom: 24, left: 40, right: 40,
    paddingTop: 6, borderTopWidth: 0.5, borderTopColor: BORDER, borderTopStyle: "solid",
    alignItems: "center",
  },
  footerText: { fontSize: 6.5, color: SECONDARY, marginBottom: 1 },
  watermark: {
    position: "absolute", top: "45%", left: "50%", width: 160, height: 160,
    marginLeft: -80, marginTop: -80, opacity: 0.04, objectFit: "contain",
    transform: "rotate(-30deg)",
  },
});

function InternalResultPDF({ result, student, logoUrl }) {
  const exam = result.exam || {};
  const subjectResults = result.SubjectResult || [];
  const totalObtained = subjectResults.reduce((sum, s) => sum + (s.obtainedmarks || 0), 0);
  const totalMax = subjectResults.reduce((sum, s) => sum + (s.totalMarks || 0), 0);
  const overallPercentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 100) / 100 : 0;
  const overallResult = subjectResults.every((s) => s.resultResult === "Pass") ? "Pass" : "Fail";

  const examType = exam.examTiype || "Internal Assessment";

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <View style={pdfStyles.pageBorder} />
        {logoUrl ? <Image src={logoUrl} style={pdfStyles.watermark} /> : null}

        <View style={pdfStyles.body}>
          <View style={pdfStyles.header}>
            {logoUrl ? (
              <Image src={logoUrl} style={pdfStyles.logo} />
            ) : (
              <View style={pdfStyles.logoFallback}>
                <Text style={pdfStyles.logoFallbackText}>ACE</Text>
              </View>
            )}
            <View style={pdfStyles.headerText}>
              <Text style={pdfStyles.collegeName}>KIT COLLEGE OF ENGINEERING</Text>
              <Text style={pdfStyles.collegeSub}>AND TECHNOLOGY</Text>
            </View>
            <View style={pdfStyles.headerSpacer} />
          </View>

          <View style={pdfStyles.divider} />
          <View style={pdfStyles.dividerDouble} />

          <Text style={pdfStyles.title}>{examType} Result</Text>

          <View style={pdfStyles.infoGrid}>
            <View style={pdfStyles.infoBox}>
              <Text style={pdfStyles.infoLabel}>Student Name</Text>
              <Text style={pdfStyles.infoValue}>{student?.fullName || "\u2014"}</Text>
            </View>
            <View style={pdfStyles.infoBox}>
              <Text style={pdfStyles.infoLabel}>Application ID</Text>
              <Text style={pdfStyles.infoValue}>{student?.applicationID || "\u2014"}</Text>
            </View>
            <View style={pdfStyles.infoBox}>
              <Text style={pdfStyles.infoLabel}>Exam Name</Text>
              <Text style={pdfStyles.infoValue}>{exam.examName || "\u2014"}</Text>
            </View>
            <View style={pdfStyles.infoBox}>
              <Text style={pdfStyles.infoLabel}>Semester</Text>
              <Text style={pdfStyles.infoValue}>{result.Semester || "\u2014"}</Text>
            </View>
            <View style={pdfStyles.infoBox}>
              <Text style={pdfStyles.infoLabel}>Department</Text>
              <Text style={pdfStyles.infoValue}>{result.department?.deptName || "\u2014"}</Text>
            </View>
            <View style={pdfStyles.infoBox}>
              <Text style={pdfStyles.infoLabel}>Course</Text>
              <Text style={pdfStyles.infoValue}>{result.course?.courseName || "\u2014"}</Text>
            </View>
          </View>

          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>Subject-wise Results</Text>
            {subjectResults.length > 0 ? (
              <>
                <View style={pdfStyles.tableHeader}>
                  <Text style={[pdfStyles.tableHeaderText, { width: 22, textAlign: "center" }]}>#</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 2.5 }]}>Subject</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 0.8, textAlign: "center" }]}>Total</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 0.8, textAlign: "center" }]}>Pass</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 0.8, textAlign: "center" }]}>Obtained</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 0.7, textAlign: "center" }]}>%</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 0.6, textAlign: "center" }]}>Grade</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 0.7, textAlign: "center" }]}>Result</Text>
                </View>
                {subjectResults.map((sr, i) => (
                  <View key={i} style={i === subjectResults.length - 1 ? pdfStyles.tableRowLast : pdfStyles.tableRow}>
                    <Text style={[pdfStyles.tableCell, { width: 22, textAlign: "center" }]}>{i + 1}</Text>
                    <Text style={[pdfStyles.tableCellBold, { flex: 2.5 }]}>{sr.subject?.subjectName || "\u2014"}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 0.8, textAlign: "center" }]}>{sr.totalMarks}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 0.8, textAlign: "center" }]}>{sr.passingmarks}</Text>
                    <Text style={[pdfStyles.tableCellBold, { flex: 0.8, textAlign: "center" }]}>{sr.obtainedmarks}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 0.7, textAlign: "center" }]}>{sr.percentage}%</Text>
                    <Text style={[pdfStyles.tableCellBold, { flex: 0.6, textAlign: "center" }]}>{sr.grade}</Text>
                    <Text style={[pdfStyles.tableCellBold, { flex: 0.7, textAlign: "center" }]}>{sr.resultResult}</Text>
                  </View>
                ))}
                <View style={pdfStyles.totalRow}>
                  <Text style={[pdfStyles.totalCell, { width: 22 }]}></Text>
                  <Text style={[pdfStyles.totalCell, { flex: 2.5 }]}>TOTAL</Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.8, textAlign: "center" }]}>{totalMax}</Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.8, textAlign: "center" }]}></Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.8, textAlign: "center" }]}>{totalObtained}</Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.7, textAlign: "center" }]}>{overallPercentage}%</Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.6, textAlign: "center" }]}></Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.7, textAlign: "center" }]}>{overallResult}</Text>
                </View>
              </>
            ) : (
              <Text style={{ fontSize: 8, color: SECONDARY, textAlign: "center", padding: 12 }}>
                No subject results available
              </Text>
            )}
          </View>
        </View>

        <View style={{
          position: "absolute", bottom: 50, left: 40, right: 40,
          flexDirection: "row", justifyContent: "space-between",
        }}>
          <View>
            <Text style={{ fontSize: 7, color: SECONDARY }}>Student Signature</Text>
            <View style={{ width: 100, borderTopWidth: 0.5, borderTopColor: BORDER, marginTop: 22 }} />
          </View>
          <View style={{ alignItems: "center" }}>
            <Text style={{ fontSize: 7, color: SECONDARY }}>Faculty Signature</Text>
            <View style={{ width: 100, borderTopWidth: 0.5, borderTopColor: BORDER, marginTop: 22 }} />
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 7, color: SECONDARY }}>HOD Signature</Text>
            <View style={{ width: 100, borderTopWidth: 0.5, borderTopColor: BORDER, marginTop: 22 }} />
          </View>
        </View>

        <View style={pdfStyles.footer}>
          <Text style={pdfStyles.footerText}>KIT College of Engineering & Technology</Text>
          <Text style={pdfStyles.footerText}>This is a computer-generated document. No signature required.</Text>
        </View>
      </Page>
    </Document>
  );
}

export default function StudentInternalResults({ student }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logoUrl, setLogoUrl] = useState("");
  const [logoBase64, setLogoBase64] = useState("");
  const [previewResult, setPreviewResult] = useState(null);

  const studentDocId = student?.documentId;

  useEffect(() => {
    if (!studentDocId) return;
    setLoading(true);
    axios
      .get(
        `${config.BASE_URL}/api/results?filters[student][documentId][$eq]=${studentDocId}&filters[isReleased][$eq]=true&populate[student][populate][department]=true&populate[student][populate][course]=true&populate[student][populate][studentPhoto]=true&populate[course]=true&populate[department]=true&populate[exam]=true&populate[SubjectResult][populate][subject]=true&pagination[pageSize]=9999`
      )
      .then((res) => {
        const allResults = res?.data?.data || [];
        const internalResults = allResults.filter((r) => {
          const examType = r.exam?.examTiype || "";
          return examType === "Internal Assessment" || examType === "Unit Test";
        });
        setResults(internalResults);
      })
      .catch(() => {
        toast.error("Failed to load internal results");
      })
      .finally(() => setLoading(false));

    axios
      .get(`${config.BASE_URL}/api/Navbars?populate=*`)
      .then((res) => {
        const navData = res?.data?.data?.[0];
        if (navData) {
          const logo = navData.logo?.url || navData.Logo?.url;
          if (logo) {
            const fullLogo = toAbsoluteUrl(logo);
            setLogoUrl(fullLogo);
            fetch(fullLogo)
              .then((r) => r.blob())
              .then((blob) => {
                const reader = new FileReader();
                reader.onloadend = () => setLogoBase64(reader.result);
                reader.readAsDataURL(blob);
              })
              .catch(() => setLogoBase64(fullLogo));
          }
        }
      })
      .catch(() => {});
  }, [studentDocId]);

  const internalResults = results.filter((r) => r.exam?.examTiype === "Internal Assessment");
  const unitTestResults = results.filter((r) => r.exam?.examTiype === "Unit Test");

  const getGradeColor = (grade) => {
    if (!grade) return "";
    if (grade === "F") return "sir-grade-fail";
    if (["O", "A+", "A"].includes(grade)) return "sir-grade-excellent";
    if (["B+", "B"].includes(grade)) return "sir-grade-good";
    return "sir-grade-average";
  };

  if (loading) {
    return (
      <div className="sir-page">
        <div className="sir-loading">
          <div className="sir-spinner" />
          <p>Loading your internal results...</p>
        </div>
      </div>
    );
  }

  const renderResultCard = (result, type) => {
    const exam = result.exam || {};
    const subjectResults = result.SubjectResult || [];
    const totalObtained = subjectResults.reduce((sum, s) => sum + (s.obtainedmarks || 0), 0);
    const totalMax = subjectResults.reduce((sum, s) => sum + (s.totalMarks || 0), 0);
    const overallPercentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 100) / 100 : 0;
    const overallResult = subjectResults.every((s) => s.resultResult === "Pass") ? "Pass" : "Fail";
    const cardClass = type === "internal" ? "sir-card-internal" : "sir-card-ut";
    const badgeClass = type === "internal" ? "sir-badge-internal" : "sir-badge-ut";
    const badgeLabel = type === "internal" ? "Internal Assessment" : "Unit Test";

    return (
      <div key={result.documentId} className={`sir-card ${cardClass}`}>
        <div className="sir-card-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className={`sir-card-badge ${badgeClass}`}>
              {type === "internal" ? <HiOutlineClipboardDocument size={11} /> : <HiOutlineBookOpen size={11} />}
              {badgeLabel}
            </span>
            <span className="sir-card-badge sir-badge-released">
              <HiOutlineCheckCircle size={11} />
              Released
            </span>
          </div>
          <span className="sir-card-date">{result.Semester || ""}</span>
        </div>

        <h4 className="sir-card-exam-name">{exam.examName || "Exam"}</h4>

        <div className="sir-card-info">
          <div className="sir-card-info-item">
            <HiOutlineAcademicCap size={14} />
            <div>
              <span className="sir-info-label">Department</span>
              <span className="sir-info-value">{result.department?.deptName || "—"}</span>
            </div>
          </div>
          <div className="sir-card-info-item">
            <HiOutlineBookOpen size={14} />
            <div>
              <span className="sir-info-label">Course</span>
              <span className="sir-info-value">{result.course?.courseName || "—"}</span>
            </div>
          </div>
          <div className="sir-card-info-item">
            <HiOutlineAcademicCap size={14} />
            <div>
              <span className="sir-info-label">Overall</span>
              <span className="sir-info-value">{overallPercentage}%</span>
            </div>
          </div>
          <div className="sir-card-info-item">
            <HiOutlineCheckCircle size={14} />
            <div>
              <span className="sir-info-label">Result</span>
              <span className="sir-info-value">
                <span className={`em-badge ${overallResult === "Pass" ? "em-badge-success" : "em-badge-danger"}`}>
                  {overallResult}
                </span>
              </span>
            </div>
          </div>
        </div>

        {subjectResults.length > 0 && (
          <div className="sir-subject-results">
            <div className="sir-subject-header">
              <span>Subject</span>
              <span>Total</span>
              <span>Pass</span>
              <span>Obtained</span>
              <span>%</span>
              <span>Grade</span>
              <span>Result</span>
            </div>
            {subjectResults.map((sr, idx) => (
              <div key={idx} className="sir-subject-row">
                <span className="sir-subject-name">{sr.subject?.subjectName || "—"}</span>
                <span>{sr.totalMarks}</span>
                <span>{sr.passingmarks}</span>
                <span style={{ fontWeight: 700 }}>{sr.obtainedmarks}</span>
                <span>{sr.percentage}%</span>
                <span>
                  <span className={`sir-grade-badge ${getGradeColor(sr.grade)}`}>
                    {sr.grade}
                  </span>
                </span>
                <span>
                  <span className={`em-badge ${sr.resultResult === "Pass" ? "em-badge-success" : "em-badge-danger"}`}>
                    {sr.resultResult}
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="sir-card-actions">
          <button
            type="button"
            className="sir-btn sir-btn-preview"
            onClick={() => setPreviewResult(result)}
          >
            Preview Result
          </button>
          <PDFDownloadLink
            document={
              <InternalResultPDF
                result={result}
                student={result.student || student}
                logoUrl={logoBase64 || logoUrl}
              />
            }
            fileName={`${exam.examTiype || "Internal"}_${exam.examName || "result"}_${student?.fullName || "student"}.pdf`}
            style={{ textDecoration: "none" }}
          >
            {({ loading: pdfLoading }) => (
              <button
                type="button"
                className="sir-btn sir-btn-download"
                disabled={pdfLoading}
              >
                <HiOutlineArrowDownTray size={14} />
                {pdfLoading ? "Generating..." : "Download PDF"}
              </button>
            )}
          </PDFDownloadLink>
        </div>
      </div>
    );
  };

  return (
    <div className="sir-page">
      <div className="sir-header">
        <div className="sir-header-left">
          <div className="sir-header-icon">
            <HiOutlineClipboardDocument size={20} />
          </div>
          <div>
            <h2 className="sir-title">Internal & Unit Test Results</h2>
            <p className="sir-subtitle">
              {results.length > 0
                ? `You have ${results.length} released result${results.length > 1 ? "s" : ""}`
                : "No internal results released yet"}
            </p>
          </div>
        </div>
      </div>

      {results.length > 0 && (
        <div className="sir-notification">
          <HiOutlineBell size={18} />
          <div className="sir-notification-text">
            <strong>Internal Results Available!</strong>
            <span>
              Your internal assessment and unit test results have been released by your faculty.
            </span>
          </div>
          <HiOutlineCheckCircle size={18} className="sir-notification-check" />
        </div>
      )}

      {results.length > 0 && (
        <div className="sir-stats">
          <div className="sir-stat-card">
            <div className="sir-stat-icon sir-icon-primary">
              <HiOutlineClipboardDocument size={18} />
            </div>
            <div className="sir-stat-info">
              <span className="sir-stat-value">{internalResults.length}</span>
              <span className="sir-stat-label">Internal Assessments</span>
            </div>
          </div>
          <div className="sir-stat-card">
            <div className="sir-stat-icon sir-icon-success">
              <HiOutlineBookOpen size={18} />
            </div>
            <div className="sir-stat-info">
              <span className="sir-stat-value">{unitTestResults.length}</span>
              <span className="sir-stat-label">Unit Tests</span>
            </div>
          </div>
          <div className="sir-stat-card">
            <div className="sir-stat-icon sir-icon-warning">
              <HiOutlineCheckCircle size={18} />
            </div>
            <div className="sir-stat-info">
              <span className="sir-stat-value">{results.length}</span>
              <span className="sir-stat-label">Total Released</span>
            </div>
          </div>
        </div>
      )}

      {results.length === 0 && (
        <div className="sir-empty">
          <HiOutlineClipboardDocument size={48} />
          <h3>No Internal Results</h3>
          <p>
            Your internal assessment and unit test results will appear here once they
            are entered and released by your faculty.
          </p>
        </div>
      )}

      {internalResults.length > 0 && (
        <div className="sir-section">
          <div className="sir-section-header">
            <h3 className="sir-section-title">
              <HiOutlineClipboardDocument size={16} />
              Internal Assessment Results
            </h3>
            <span className="sir-section-count">{internalResults.length}</span>
          </div>
          <div className="sir-cards">
            {internalResults.map((r) => renderResultCard(r, "internal"))}
          </div>
        </div>
      )}

      {unitTestResults.length > 0 && (
        <div className="sir-section">
          <div className="sir-section-header">
            <h3 className="sir-section-title">
              <HiOutlineBookOpen size={16} />
              Unit Test Results
            </h3>
            <span className="sir-section-count">{unitTestResults.length}</span>
          </div>
          <div className="sir-cards">
            {unitTestResults.map((r) => renderResultCard(r, "ut"))}
          </div>
        </div>
      )}

      {previewResult && (
        <div className="sir-overlay" onClick={() => setPreviewResult(null)}>
          <div className="sir-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sir-preview-header">
              <div className="sir-preview-header-left">
                <HiOutlineClipboardDocument size={18} />
                <span>Internal Result Preview</span>
              </div>
              <div className="sir-preview-header-right">
                <PDFDownloadLink
                  document={
                    <InternalResultPDF
                      result={previewResult}
                      student={previewResult.student || student}
                      logoUrl={logoBase64 || logoUrl}
                    />
                  }
                  fileName={`${previewResult.exam?.examTiype || "Internal"}_${previewResult.exam?.examName || "result"}_${student?.fullName || "student"}.pdf`}
                  style={{ textDecoration: "none" }}
                >
                  {({ loading: pdfLoading }) => (
                    <button
                      type="button"
                      className="sir-btn sir-btn-download"
                      disabled={pdfLoading}
                    >
                      <HiOutlineArrowDownTray size={14} />
                      {pdfLoading ? "Generating..." : "Download PDF"}
                    </button>
                  )}
                </PDFDownloadLink>
                <button
                  type="button"
                  className="sir-preview-close"
                  onClick={() => setPreviewResult(null)}
                >
                  <HiOutlineXMark size={20} />
                </button>
              </div>
            </div>
            <div className="sir-preview-body">
              <PDFViewer width="100%" height="100%" showToolbar={false}>
                <InternalResultPDF
                  result={previewResult}
                  student={previewResult.student || student}
                  logoUrl={logoBase64 || logoUrl}
                />
              </PDFViewer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

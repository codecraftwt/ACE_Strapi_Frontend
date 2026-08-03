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
  HiOutlineDocumentDuplicate,
  HiOutlineCheckCircle,
  HiOutlineLockClosed,
  HiOutlineEye,
  HiOutlineArrowDownTray,
  HiOutlineXMark,
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineShieldCheck,
} from "react-icons/hi2";
import config from "../../../config";
import { getMediaUrl, toAbsoluteUrl } from "../../../utils/media.js";
import "../HallTicket/StudentHallTicket.css";
import "./StudentResults.css";

const PRIMARY = "#1a1a2e";
const SECONDARY = "#4a4a5a";
const BORDER = "#cccccc";
const WHITE = "#ffffff";

const pdfStyles = StyleSheet.create({
  page: { padding: 0, fontFamily: "Helvetica", backgroundColor: WHITE },
  pageBorder: {
    position: "absolute", top: 18, left: 18, right: 18, bottom: 18,
    borderWidth: 2, borderColor: PRIMARY, borderStyle: "solid",
  },
  pageInnerBorder: {
    position: "absolute", top: 22, left: 22, right: 22, bottom: 22,
    borderWidth: 0.5, borderColor: "#b0b8c8", borderStyle: "solid",
  },
  body: { padding: "30 44 24" },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  logo: { width: 72, height: 72, objectFit: "contain" },
  logoFallback: {
    width: 72, height: 72, backgroundColor: PRIMARY, display: "flex",
    alignItems: "center", justifyContent: "center", borderRadius: 6,
  },
  logoFallbackText: { color: WHITE, fontSize: 18, fontWeight: "bold", fontFamily: "Helvetica-Bold" },
  headerText: { flex: 1, marginLeft: 14 },
  collegeName: { fontSize: 16, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: PRIMARY, textAlign: "center", lineHeight: 1.2 },
  collegeSub: { fontSize: 9, color: SECONDARY, textAlign: "center", marginTop: 2, letterSpacing: 2 },
  headerSpacer: { width: 72 },
  topBar: { height: 4, backgroundColor: PRIMARY, marginBottom: 8 },
  divider: { height: 0.5, backgroundColor: BORDER, marginBottom: 4 },
  dividerDouble: { flexDirection: "row", marginBottom: 10, gap: 2 },
  titleBlock: {
    padding: "8 0", marginBottom: 12,
    borderBottomWidth: 2, borderBottomColor: PRIMARY, borderBottomStyle: "solid",
    borderTopWidth: 2, borderTopColor: PRIMARY, borderTopStyle: "solid",
    backgroundColor: "#f0f4ff",
  },
  title: {
    fontSize: 14, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: PRIMARY,
    textAlign: "center", letterSpacing: 4, textTransform: "uppercase",
  },
  infoGrid: { flexDirection: "row", flexWrap: "wrap", marginBottom: 12 },
  infoBox: {
    width: "50%", paddingHorizontal: 8, paddingVertical: 5,
    borderBottomWidth: 0.3, borderBottomColor: "#d0d5dd", borderBottomStyle: "solid",
  },
  infoLabel: { fontSize: 6.5, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: "#8892a4", textTransform: "uppercase", letterSpacing: 0.8 },
  infoValue: { fontSize: 9.5, color: PRIMARY, marginTop: 1, fontWeight: "bold", fontFamily: "Helvetica-Bold" },
  photoBox: {
    width: 65, height: 75, borderWidth: 0.5, borderColor: BORDER, borderStyle: "solid",
    display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
  },
  photo: { width: 65, height: 75, objectFit: "cover" },
  photoPlaceholder: { fontSize: 6.5, color: SECONDARY, textAlign: "center" },
  section: { marginBottom: 10 },
  sectionTitle: {
    fontSize: 8.5, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: WHITE,
    letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 0,
    padding: "5 8", backgroundColor: PRIMARY,
  },
  tableHeader: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: PRIMARY, borderBottomStyle: "solid", backgroundColor: "#e8edf5" },
  tableHeaderText: { fontSize: 6.5, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: PRIMARY, padding: "4 5", textTransform: "uppercase", letterSpacing: 0.3 },
  tableRow: { flexDirection: "row", borderBottomWidth: 0.3, borderBottomColor: BORDER, borderBottomStyle: "solid" },
  tableRowAlt: { flexDirection: "row", borderBottomWidth: 0.3, borderBottomColor: BORDER, borderBottomStyle: "solid", backgroundColor: "#f8f9fc" },
  tableRowLast: { flexDirection: "row" },
  tableCell: { fontSize: 7.5, color: "#333", padding: "4.5 5", flex: 1 },
  tableCellBold: { fontSize: 7.5, color: PRIMARY, padding: "4.5 5", flex: 1, fontWeight: "bold", fontFamily: "Helvetica-Bold" },
  totalRow: {
    flexDirection: "row", borderTopWidth: 1.5, borderTopColor: PRIMARY, borderTopStyle: "solid",
    backgroundColor: "#e8edf5",
  },
  totalCell: { fontSize: 8, color: PRIMARY, padding: "5 5", fontWeight: "bold", fontFamily: "Helvetica-Bold", flex: 1 },
  resultPassCell: { fontSize: 7.5, color: "#16a34a", padding: "4.5 5", flex: 1, fontWeight: "bold", fontFamily: "Helvetica-Bold", textAlign: "center" },
  resultFailCell: { fontSize: 7.5, color: "#dc2626", padding: "4.5 5", flex: 1, fontWeight: "bold", fontFamily: "Helvetica-Bold", textAlign: "center" },
  footer: {
    position: "absolute", bottom: 24, left: 40, right: 40,
    paddingTop: 6, borderTopWidth: 0.5, borderTopColor: BORDER, borderTopStyle: "solid",
    alignItems: "center",
  },
  footerText: { fontSize: 6.5, color: "#8892a4", marginBottom: 1 },
  watermark: {
    position: "absolute", top: "42%", left: "50%", width: 200, height: 200,
    marginLeft: -100, marginTop: -100, opacity: 0.03, objectFit: "contain",
    transform: "rotate(-30deg)",
  },
});

function ResultPDF({ result, student, logoUrl, examType, hallTicket }) {
  const exam = result.exam || {};
  const subjectResults = result.SubjectResult || [];
  const totalObtained = subjectResults.reduce((sum, s) => sum + (s.obtainedmarks || 0), 0);
  const totalMax = subjectResults.reduce((sum, s) => sum + (s.totalMarks || 0), 0);
  const overallPercentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 100) / 100 : 0;
  const overallResult = subjectResults.every((s) => s.resultResult === "Pass") ? "Pass" : "Fail";
  const seatNumber = hallTicket?.SeatNumber || student?.SeatNumber || "\u2014";
  const hallTicketNo = hallTicket?.hallTicketNo || "\u2014";
  const photoUrl = getMediaUrl(student?.studentPhoto);

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <View style={pdfStyles.pageBorder} />
        <View style={pdfStyles.pageInnerBorder} />
        {logoUrl ? <Image src={logoUrl} style={pdfStyles.watermark} /> : null}

        <View style={pdfStyles.body}>
          <View style={pdfStyles.topBar} />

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
              <Text style={{ fontSize: 6.5, color: "#8892a4", textAlign: "center", marginTop: 2 }}>
                Affiliated to JNTU | Approved by AICTE | NAAC Accredited
              </Text>
            </View>
            <View style={pdfStyles.headerSpacer} />
          </View>

          <View style={pdfStyles.dividerDouble}>
            <View style={{ flex: 1, height: 2, backgroundColor: PRIMARY }} />
            <View style={{ flex: 1, height: 0.5, backgroundColor: PRIMARY, marginTop: 2 }} />
          </View>

          <View style={pdfStyles.titleBlock}>
            <Text style={pdfStyles.title}>{examType || "Semester"} Result Card</Text>
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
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
                  <Text style={pdfStyles.infoLabel}>Hall Ticket No.</Text>
                  <Text style={pdfStyles.infoValue}>{hallTicketNo}</Text>
                </View>
                <View style={pdfStyles.infoBox}>
                  <Text style={pdfStyles.infoLabel}>Seat Number</Text>
                  <Text style={pdfStyles.infoValue}>{seatNumber}</Text>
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
            </View>
            <View style={pdfStyles.photoBox}>
              {photoUrl ? (
                <Image src={photoUrl} style={pdfStyles.photo} />
              ) : (
                <Text style={pdfStyles.photoPlaceholder}>Student{"\n"}Photo</Text>
              )}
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
                  <View key={i} style={i % 2 === 0 ? (i === subjectResults.length - 1 ? pdfStyles.tableRowLast : pdfStyles.tableRow) : (i === subjectResults.length - 1 ? pdfStyles.tableRowLast : pdfStyles.tableRowAlt)}>
                    <Text style={[pdfStyles.tableCell, { width: 22, textAlign: "center" }]}>{i + 1}</Text>
                    <Text style={[pdfStyles.tableCellBold, { flex: 2.5 }]}>{sr.subject?.subjectName || "\u2014"}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 0.8, textAlign: "center" }]}>{sr.totalMarks}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 0.8, textAlign: "center" }]}>{sr.passingmarks}</Text>
                    <Text style={[pdfStyles.tableCellBold, { flex: 0.8, textAlign: "center", color: PRIMARY }]}>{sr.obtainedmarks}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 0.7, textAlign: "center" }]}>{sr.percentage}%</Text>
                    <Text style={[pdfStyles.tableCellBold, { flex: 0.6, textAlign: "center" }]}>{sr.grade}</Text>
                    <Text style={sr.resultResult === "Pass" ? pdfStyles.resultPassCell : pdfStyles.resultFailCell}>{sr.resultResult}</Text>
                  </View>
                ))}
                <View style={pdfStyles.totalRow}>
                  <Text style={[pdfStyles.totalCell, { width: 22 }]}></Text>
                  <Text style={[pdfStyles.totalCell, { flex: 2.5 }]}>TOTAL</Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.8, textAlign: "center" }]}>{totalMax}</Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.8, textAlign: "center" }]}></Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.8, textAlign: "center", color: PRIMARY }]}>{totalObtained}</Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.7, textAlign: "center" }]}>{overallPercentage}%</Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.6, textAlign: "center" }]}></Text>
                  <Text style={[pdfStyles.totalCell, { flex: 0.7, textAlign: "center", color: overallResult === "Pass" ? "#16a34a" : "#dc2626" }]}>{overallResult}</Text>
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
          position: "absolute", bottom: 50, left: 44, right: 44,
          flexDirection: "row", justifyContent: "space-between",
        }}>
          <View>
            <Text style={{ fontSize: 7, color: "#8892a4" }}>Student Signature</Text>
            <View style={{ width: 100, borderTopWidth: 0.5, borderTopColor: BORDER, marginTop: 22 }} />
          </View>
          <View style={{ alignItems: "center" }}>
            <Text style={{ fontSize: 7, color: "#8892a4" }}>Faculty Signature</Text>
            <View style={{ width: 100, borderTopWidth: 0.5, borderTopColor: BORDER, marginTop: 22 }} />
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 7, color: "#8892a4" }}>HOD Signature</Text>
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

export default function StudentResults({ student }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logoUrl, setLogoUrl] = useState("");
  const [logoBase64, setLogoBase64] = useState("");
  const [previewResult, setPreviewResult] = useState(null);
  const [seatNumberInput, setSeatNumberInput] = useState("");
  const [seatNumberError, setSeatNumberError] = useState("");
  const [unlockedSemester, setUnlockedSemester] = useState({});
  const [hallTickets, setHallTickets] = useState([]);

  const studentDocId = student?.documentId;

  useEffect(() => {
    if (!studentDocId) return;
    setLoading(true);
    axios
      .get(
        `${config.BASE_URL}/api/results?filters[student][documentId][$eq]=${studentDocId}&populate[student][populate][department]=true&populate[student][populate][course]=true&populate[student][populate][studentPhoto]=true&populate[course]=true&populate[department]=true&populate[exam]=true&populate[SubjectResult][populate][subject]=true&pagination[pageSize]=9999`
      )
      .then((res) => {
        setResults(res?.data?.data || []);
      })
      .catch(() => {
        toast.error("Failed to load results");
      })
      .finally(() => setLoading(false));

    axios
      .get(
        `${config.BASE_URL}/api/hall-tickets?filters[students_admission][documentId][$eq]=${studentDocId}&populate[exam]=true&populate[students_admission]=true&pagination[pageSize]=9999`
      )
      .then((res) => {
        setHallTickets(res?.data?.data || []);
      })
      .catch(() => {});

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

  const getGradeColor = (grade) => {
    if (!grade) return "";
    if (grade === "F") return "sr-grade-fail";
    if (["O", "A+", "A"].includes(grade)) return "sr-grade-excellent";
    if (["B+", "B"].includes(grade)) return "sr-grade-good";
    return "sr-grade-average";
  };

  const findTicketForResult = (result) => {
    const examDocId = result.exam?.documentId;
    if (examDocId) {
      const byExam = hallTickets.find((t) => t.exam?.documentId === examDocId);
      if (byExam) return byExam;
    }
    const isSemesterExam =
      (result.exam?.examTiype || "").toLowerCase().trim() === "semester exam";
    if (isSemesterExam) {
      const examName = (result.exam?.examName || "").trim().toLowerCase();
      if (examName) {
        const byName = hallTickets.find(
          (t) => (t.exam?.examName || "").trim().toLowerCase() === examName
        );
        if (byName) {
          console.log("[SeatVerify] hall ticket matched by exam name instead of documentId:", byName.documentId);
          return byName;
        }
      }
      const semester = result.Semester || "";
      if (semester) {
        const bySemester = hallTickets.find((t) => (t.exam?.Semester || "") === semester);
        if (bySemester) {
          console.log("[SeatVerify] hall ticket matched by semester instead of documentId:", bySemester.documentId);
          return bySemester;
        }
      }
    }
    return null;
  };

  const getHallTicketForResult = (result) => findTicketForResult(result);

  const sortedResults = [...results].sort((a, b) => {
    const dateA = a.updatedAt || a.createdAt || "";
    const dateB = b.updatedAt || b.createdAt || "";
    return dateB.localeCompare(dateA);
  });

  const isUnitOrInternal = (result) => {
    const type = (result.exam?.examTiype || "").toLowerCase().trim();
    return type === "unit test" || type === "internal";
  };

  const isSemester = (result) => {
    const type = (result.exam?.examTiype || "").toLowerCase().trim();
    return type === "semester exam";
  };

  const seatValueEqual = (a, b) => {
    const va = String(a ?? "").trim().toLowerCase();
    const vb = String(b ?? "").trim().toLowerCase();
    if (va && vb && va === vb) return true;
    if (/^\d+$/.test(va) && /^\d+$/.test(vb)) return Number(va) === Number(vb);
    return false;
  };

  const handleSeatVerify = (result) => {
    const entered = seatNumberInput.trim();
    if (!entered) {
      setSeatNumberError("Please enter your seat number");
      return;
    }

    const examDocId = result.exam?.documentId;
    let ticket = findTicketForResult(result);

    

    if (ticket) {
      console.log("[SeatVerify] matched ticket seat number:", ticket.SeatNumber);
    } else {
      console.log("[SeatVerify] no hall ticket matched exam documentId - searching by seat number...");
      ticket =
        hallTickets.find(
          (t) => seatValueEqual(t.SeatNumber, entered) || seatValueEqual(t.hallTicketNo, entered)
        ) || null;
    }

    const seatFromTicket = ticket?.SeatNumber ?? "";
    const seatFromStudent = String(result.student?.SeatNumber ?? student?.SeatNumber ?? "");

    console.log(
      "[SeatVerify] actual seat number on record:",
      seatFromTicket || seatFromStudent || "NOT FOUND"
    );
    console.log(
      "[SeatVerify] comparison - entered:",
      JSON.stringify(entered),
      "| seatFromTicket:",
      JSON.stringify(seatFromTicket),
      "| seatFromStudent:",
      JSON.stringify(seatFromStudent)
    );

    const matches =
      seatValueEqual(entered, seatFromTicket) || seatValueEqual(entered, seatFromStudent);

    if (matches) {
      setSeatNumberError("");
      setUnlockedSemester((prev) => ({ ...prev, [result.documentId]: true }));
      setSeatNumberInput("");
    } else {
      setSeatNumberError("Seat number does not match. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="sht-page">
        <div className="sht-loading">
          <div className="sht-spinner" />
          <p>Loading your results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sht-page">
      <div className="sht-header">
        <div className="sht-header-left">
          <div className="sht-header-icon">
            <HiOutlineDocumentDuplicate size={20} />
          </div>
          <div>
            <h2 className="sht-title">Results</h2>
            <p className="sht-subtitle">
              {results.length > 0
                ? `${results.length} result${results.length > 1 ? "s" : ""} found`
                : "No results available"}
            </p>
          </div>
        </div>
      </div>

      {results.length === 0 && (
        <div className="sht-empty">
          <HiOutlineDocumentDuplicate size={48} />
          <h3>No Results</h3>
          <p>
            Your exam results will appear here once they are entered and released by
            the examination department.
          </p>
        </div>
      )}

      {results.length > 0 && (
        <div className="em-card">
          <div className="em-card-header">
            <div className="em-card-title">
              <HiOutlineDocumentDuplicate size={15} />
              All Results ({results.length})
            </div>
          </div>
          <div className="em-table-wrapper">
            <table className="em-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Exam Name</th>
                  <th>Type</th>
                  <th>Semester</th>
                  <th>Course</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedResults.map((result, idx) => {
                  const exam = result.exam || {};
                  const released = result.isReleased === true;
                  const type = exam.examTiype || "—";
                  const unitOrInternal = isUnitOrInternal(result);
                  const semesterExam = isSemester(result);
                  const unlocked = unlockedSemester[result.documentId];

                  return (
                    <tr key={result.documentId}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{exam.examName || "—"}</td>
                      <td>
                        <span className="em-badge em-badge-warning">{type}</span>
                      </td>
                      <td>{result.Semester || "—"}</td>
                      <td>{result.course?.courseName || "—"}</td>
                      <td>
                        {released ? (
                          <span className="em-badge em-badge-success">
                            <HiOutlineCheckCircle size={11} /> Released
                          </span>
                        ) : (
                          <span className="em-badge em-badge-neutral">
                            <HiOutlineLockClosed size={11} /> Locked
                          </span>
                        )}
                      </td>
                      <td>
                        {!released ? (
                          <span style={{ color: "var(--fd-text-secondary, #9ca3af)", fontSize: "0.75rem" }}>
                            Not available
                          </span>
                        ) : unitOrInternal ? (
                          <button
                            type="button"
                            className="em-btn em-btn-primary em-btn-sm"
                            onClick={() => setPreviewResult(result)}
                          >
                            <HiOutlineEye size={13} /> View
                          </button>
                        ) : semesterExam && !unlocked ? (
                          <button
                            type="button"
                            className="em-btn em-btn-primary em-btn-sm"
                            onClick={() => setPreviewResult(result)}
                          >
                            <HiOutlineEye size={13} /> View
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="em-btn em-btn-primary em-btn-sm"
                            onClick={() => setPreviewResult(result)}
                          >
                            <HiOutlineEye size={13} /> View
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {previewResult && (
        <div className="sht-overlay" onClick={() => { setPreviewResult(null); setSeatNumberError(""); setSeatNumberInput(""); }}>
          <div className="sht-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sht-preview-header">
              <div className="sht-preview-header-left">
                <HiOutlineDocumentDuplicate size={18} />
                <span>{previewResult.exam?.examName || "Result"}</span>
              </div>
              <div className="sht-preview-header-right">
                {((isSemester(previewResult) && unlockedSemester[previewResult.documentId]) || isUnitOrInternal(previewResult)) && (
                  <PDFDownloadLink
                    document={
                      <ResultPDF
                        result={previewResult}
                        student={previewResult.student || student}
                        logoUrl={logoBase64 || logoUrl}
                        examType={isUnitOrInternal(previewResult) ? "Internal" : "Semester"}
                        hallTicket={getHallTicketForResult(previewResult)}
                      />
                    }
                    fileName={`Result_${previewResult.exam?.examName || "result"}_${student?.fullName || "student"}.pdf`}
                    style={{ textDecoration: "none" }}
                  >
                    {({ loading: pdfLoading }) => (
                      <button type="button" className="sht-btn sht-btn-download" disabled={pdfLoading}>
                        <HiOutlineArrowDownTray size={14} />
                        {pdfLoading ? "Generating..." : "Download PDF"}
                      </button>
                    )}
                  </PDFDownloadLink>
                )}
                <button type="button" className="sht-preview-close" onClick={() => { setPreviewResult(null); setSeatNumberError(""); setSeatNumberInput(""); }}>
                  <HiOutlineXMark size={20} />
                </button>
              </div>
            </div>
            <div className="sht-preview-body">
              {isUnitOrInternal(previewResult) ? (
                <PDFViewer width="100%" height="100%" showToolbar={false}>
                  <ResultPDF
                    result={previewResult}
                    student={previewResult.student || student}
                    logoUrl={logoBase64 || logoUrl}
                    examType="Internal"
                    hallTicket={getHallTicketForResult(previewResult)}
                  />
                </PDFViewer>
              ) : isSemester(previewResult) && !unlockedSemester[previewResult.documentId] ? (
                <div className="sr-seat-verify">
                  <HiOutlineShieldCheck size={48} style={{ color: PRIMARY, opacity: 0.6 }} />
                  <h3>Seat Number Verification</h3>
                  <p>Enter your seat number to view semester results</p>
                  <div className="sr-seat-form">
                    <input
                      type="text"
                      placeholder="Enter your seat number"
                      value={seatNumberInput}
                      onChange={(e) => { setSeatNumberInput(e.target.value); setSeatNumberError(""); }}
                      onKeyDown={(e) => { if (e.key === "Enter") handleSeatVerify(previewResult); }}
                      autoFocus
                    />
                    <button type="button" className="em-btn em-btn-primary" onClick={() => handleSeatVerify(previewResult)}>
                      <HiOutlineShieldCheck size={14} /> Verify
                    </button>
                  </div>
                  {seatNumberError && <p className="sr-seat-error">{seatNumberError}</p>}
                </div>
              ) : (
                <PDFViewer width="100%" height="100%" showToolbar={false}>
                  <ResultPDF
                    result={previewResult}
                    student={previewResult.student || student}
                    logoUrl={logoBase64 || logoUrl}
                    examType="Semester"
                    hallTicket={getHallTicketForResult(previewResult)}
                  />
                </PDFViewer>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

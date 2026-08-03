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
  HiOutlineDocumentCheck,
  HiOutlineXMark,
  HiOutlineArrowDownTray,
  HiOutlineEye,
} from "react-icons/hi2";
import config from "../../../config";
import { getMediaUrl } from "../../../utils/media.js";
import "./StudentHallTicket.css";

const PRIMARY = "#1a1a2e";
const SECONDARY = "#4a4a5a";
const BORDER = "#cccccc";
const LIGHT_BG = "#f8f8f8";
const WHITE = "#ffffff";

const pdfStyles = StyleSheet.create({
  page: { padding: 0, fontFamily: "Helvetica", backgroundColor: WHITE },
  pageBorder: {
    position: "absolute", top: 20, left: 20, right: 20, bottom: 20,
    borderWidth: 1, borderColor: PRIMARY, borderStyle: "solid",
  },
  body: { padding: "28 40 24" },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  logo: { width: 55, height: 55, objectFit: "contain" },
  logoFallback: {
    width: 55, height: 55, backgroundColor: PRIMARY, display: "flex",
    alignItems: "center", justifyContent: "center",
  },
  logoFallbackText: { color: WHITE, fontSize: 16, fontWeight: "bold", fontFamily: "Helvetica-Bold" },
  headerText: { flex: 1, marginLeft: 12 },
  collegeName: { fontSize: 15, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: PRIMARY, textAlign: "center", lineHeight: 1.2 },
  collegeSub: { fontSize: 9, color: SECONDARY, textAlign: "center", marginTop: 1 },
  collegeAddress: { fontSize: 7, color: SECONDARY, textAlign: "center", marginTop: 2, lineHeight: 1.3 },
  headerSpacer: { width: 55 },
  divider: { height: 0.5, backgroundColor: PRIMARY, marginBottom: 8 },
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
  tableHeaderText: { fontSize: 6.5, fontWeight: "bold", fontFamily: "Helvetica-Bold", color: PRIMARY, padding: "4 6", textTransform: "uppercase", letterSpacing: 0.3 },
  tableRow: { flexDirection: "row", borderBottomWidth: 0.3, borderBottomColor: BORDER, borderBottomStyle: "solid" },
  tableRowLast: { flexDirection: "row" },
  tableCell: { fontSize: 7.5, color: PRIMARY, padding: "4 6", flex: 1 },
  tableCellBold: { fontSize: 7.5, color: PRIMARY, padding: "4 6", flex: 1, fontWeight: "bold", fontFamily: "Helvetica-Bold" },
  footer: {
    position: "absolute", bottom: 24, left: 40, right: 40,
    paddingTop: 6, borderTopWidth: 0.5, borderTopColor: BORDER, borderTopStyle: "solid",
    alignItems: "center",
  },
  footerText: { fontSize: 6.5, color: SECONDARY, marginBottom: 1 },
  photoBox: {
    width: 65, height: 75, borderWidth: 0.5, borderColor: BORDER, borderStyle: "solid",
    display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
  },
  photo: { width: 65, height: 75, objectFit: "cover" },
  photoPlaceholder: { fontSize: 6.5, color: SECONDARY, textAlign: "center" },
  watermark: {
    position: "absolute", top: "45%", left: "50%", width: 180, height: 180,
    marginLeft: -90, marginTop: -90, opacity: 0.04, objectFit: "contain",
    transform: "rotate(-30deg)",
  },
});

function formatDate(dateStr) {
  if (!dateStr) return "\u2014";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1]} ${parts[0]}`;
}

function HallTicketPDF({ ticket, student, logoUrl, collegeAddress }) {
  const exam = ticket.exam || {};
  const hallSubjects = ticket.HallticketSubjects || [];
  const photoUrl = getMediaUrl(student?.studentPhoto);

  // Each HallticketSubjects entry has a nested "subject" relation with subjectName & SubjectCode
  const mergedSubjects = hallSubjects.map((hs) => {
    const subjectRel = hs.subject || {};
    return {
      subjectName: subjectRel.subjectName || "—",
      SubjectCode: subjectRel.SubjectCode || "—",
      examDate: hs.examDate || "",
      ExamTime: hs.ExamTime || "",
      ExamDay: hs.ExamDay || "",
      ExamRoom: hs.ExamRoom || "",
    };
  });

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <View style={pdfStyles.pageBorder} />
        {logoUrl ? <Image src={logoUrl} style={pdfStyles.watermark} /> : null}

        <View style={pdfStyles.body}>
          {/* Header */}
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
              <Text style={pdfStyles.collegeAddress}>
                {collegeAddress || "KIT College of Engineering, Gokul Shirgaon, Kolhapur - 416234"}
              </Text>
            </View>
            <View style={pdfStyles.headerSpacer} />
          </View>

          <View style={pdfStyles.divider} />
          <View style={pdfStyles.dividerDouble} />

          {/* Title */}
          <Text style={pdfStyles.title}>Examination Hall Ticket</Text>

          {/* Info Grid with Photo */}
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 10 }}>
            <View style={{ flex: 1 }}>
              <View style={pdfStyles.infoGrid}>
                <View style={pdfStyles.infoBox}>
                  <Text style={pdfStyles.infoLabel}>Hall Ticket No.</Text>
                  <Text style={pdfStyles.infoValue}>{ticket.hallTicketNo || "\u2014"}</Text>
                </View>
                <View style={pdfStyles.infoBox}>
                  <Text style={pdfStyles.infoLabel}>Seat Number</Text>
                  <Text style={pdfStyles.infoValue}>{ticket.SeatNumber || "\u2014"}</Text>
                </View>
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
                  <Text style={pdfStyles.infoValue}>{exam.Semester || "\u2014"}</Text>
                </View>
                <View style={pdfStyles.infoBox}>
                  <Text style={pdfStyles.infoLabel}>Department</Text>
                  <Text style={pdfStyles.infoValue}>{student?.department?.deptName || "\u2014"}</Text>
                </View>
                <View style={pdfStyles.infoBox}>
                  <Text style={pdfStyles.infoLabel}>Course</Text>
                  <Text style={pdfStyles.infoValue}>{student?.course?.courseName || "\u2014"}</Text>
                </View>
                <View style={pdfStyles.infoBox}>
                  <Text style={pdfStyles.infoLabel}>Exam Center</Text>
                  <Text style={pdfStyles.infoValue}>{ticket.ExamCenter || "\u2014"}</Text>
                </View>
                <View style={pdfStyles.infoBox}>
                  <Text style={pdfStyles.infoLabel}>Generated Date</Text>
                  <Text style={pdfStyles.infoValue}>{formatDate(ticket.generatedDate)}</Text>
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

          {/* Subject Schedule Table */}
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>Examination Schedule</Text>
            {mergedSubjects.length > 0 ? (
              <>
                <View style={pdfStyles.tableHeader}>
                  <Text style={[pdfStyles.tableHeaderText, { width: 24, textAlign: "center" }]}>#</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 2.5 }]}>Subject Name</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 1 }]}>Code</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 1.2 }]}>Date</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 0.8 }]}>Time</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 1 }]}>Day</Text>
                  <Text style={[pdfStyles.tableHeaderText, { flex: 0.8 }]}>Room</Text>
                </View>
                {mergedSubjects.map((subj, i) => (
                  <View key={i} style={i === mergedSubjects.length - 1 ? pdfStyles.tableRowLast : pdfStyles.tableRow}>
                    <Text style={[pdfStyles.tableCell, { width: 24, textAlign: "center" }]}>{i + 1}</Text>
                    <Text style={[pdfStyles.tableCellBold, { flex: 2.5 }]}>{subj.subjectName}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 1 }]}>{subj.SubjectCode}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 1.2 }]}>{formatDate(subj.examDate)}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 0.8 }]}>{subj.ExamTime?.slice(0, 5) || "\u2014"}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 1 }]}>{subj.ExamDay || "\u2014"}</Text>
                    <Text style={[pdfStyles.tableCell, { flex: 0.8 }]}>{subj.ExamRoom || "\u2014"}</Text>
                  </View>
                ))}
              </>
            ) : (
              <Text style={{ fontSize: 8, color: SECONDARY, textAlign: "center", padding: 12 }}>
                No subject schedule available
              </Text>
            )}
          </View>
        </View>

        {/* Signatures - pinned to bottom */}
        <View style={{
          position: "absolute", bottom: 50, left: 40, right: 40,
          flexDirection: "row", justifyContent: "space-between",
        }}>
          <View>
            <Text style={{ fontSize: 7, color: SECONDARY }}>Student Signature</Text>
            <View style={{ width: 100, borderTopWidth: 0.5, borderTopColor: BORDER, marginTop: 22 }} />
          </View>
          <View style={{ alignItems: "center" }}>
            <Text style={{ fontSize: 7, color: SECONDARY }}>Invigilator Signature</Text>
            <View style={{ width: 100, borderTopWidth: 0.5, borderTopColor: BORDER, marginTop: 22 }} />
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 7, color: SECONDARY }}>Principal Signature</Text>
            <View style={{ width: 100, borderTopWidth: 0.5, borderTopColor: BORDER, marginTop: 22 }} />
          </View>
        </View>

        {/* Footer */}
        <View style={pdfStyles.footer}>
          <Text style={pdfStyles.footerText}>KIT College of Engineering & Technology</Text>
          <Text style={pdfStyles.footerText}>This is a computer-generated document. No signature required.</Text>
        </View>
      </Page>
    </Document>
  );
}

export default function StudentHallTicket({ student }) {
  const [hallTickets, setHallTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [logoUrl, setLogoUrl] = useState("");
  const [collegeAddress, setCollegeAddress] = useState("");
  const [logoBase64, setLogoBase64] = useState("");
  const [studentPhotoUrl, setStudentPhotoUrl] = useState(null);

  const studentDocId = student?.documentId;

  useEffect(() => {
    if (!studentDocId) return;

    setLoading(true);
    axios
      .get(
        `${config.BASE_URL}/api/hall-tickets?filters[students_admission][documentId][$eq]=${studentDocId}&populate[exam][populate][subjects]=true&populate[HallticketSubjects][populate][subject]=true&populate[students_admission][populate][department]=true&populate[students_admission][populate][course]=true&populate[students_admission][populate][studentPhoto]=true&pagination[pageSize]=9999`
      )
      .then((res) => {
        const tickets = res?.data?.data || [];
        setHallTickets(tickets);

        if (tickets.length > 0 && tickets[0].students_admission?.studentPhoto?.url) {
          setStudentPhotoUrl(`${config.BASE_URL}${tickets[0].students_admission.studentPhoto.url}`);
        }
      })
      .catch(() => {
        toast.error("Failed to load hall tickets");
      })
      .finally(() => setLoading(false));

    axios
      .get(`${config.BASE_URL}/api/Navbars?populate=*`)
      .then((res) => {
        const navData = res?.data?.data?.[0];
        if (navData) {
          const logo = navData.logo?.url;
          if (logo) {
            const fullLogo = `${config.BASE_URL}${logo}`;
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

    axios
      .get(`${config.BASE_URL}/api/contact`)
      .then((res) => {
        const addr = res?.data?.data?.address;
        if (addr) setCollegeAddress(addr);
      })
      .catch(() => {});
  }, [studentDocId]);

  useEffect(() => {
    if (student?.studentPhoto?.url && !studentPhotoUrl) {
      setStudentPhotoUrl(`${config.BASE_URL}${student.studentPhoto.url}`);
    }
  }, [student]);

  const publishedTickets = hallTickets.filter(
    (t) => t.HallticketStatus?.toLowerCase() === "published"
  );

  const handlePreview = (ticket) => {
    setSelectedTicket(ticket);
    setShowPreview(true);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setSelectedTicket(null);
  };

  if (loading) {
    return (
      <div className="sht-page">
        <div className="sht-loading">
          <div className="sht-spinner" />
          <p>Loading your hall tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sht-page">
      {/* Header */}
      <div className="sht-header">
        <div className="sht-header-left">
          <div className="sht-header-icon">
            <HiOutlineDocumentCheck size={20} />
          </div>
          <div>
            <h2 className="sht-title">Hall Tickets</h2>
            <p className="sht-subtitle">
              {publishedTickets.length > 0
                ? `You have ${publishedTickets.length} hall ticket${publishedTickets.length > 1 ? "s" : ""} available for download`
                : "No hall tickets available yet"}
            </p>
          </div>
        </div>
      </div>

      {/* No Published Hall Tickets */}
      {publishedTickets.length === 0 && (
        <div className="sht-empty">
          <HiOutlineDocumentCheck size={48} />
          <h3>No Published Hall Tickets</h3>
          <p>
            {hallTickets.length > 0
              ? "Your hall tickets are still in draft. They will appear here once released by the examination department."
              : "Hall tickets will appear here once they are generated by the examination department for your semester exam."}
          </p>
        </div>
      )}

      {/* Published Tickets */}
      {publishedTickets.length > 0 && (
        <div className="sht-table-card">
          <div className="sht-table-header">
            <div className="sht-table-title">
              <HiOutlineDocumentCheck size={16} />
              <span>Hall Tickets</span>
            </div>
            <span className="sht-table-count">
              {publishedTickets.length} ticket{publishedTickets.length > 1 ? "s" : ""}
            </span>
          </div>
          <div className="sht-table-wrapper">
            <table className="sht-table">
              <thead>
                <tr>
                  <th className="sht-th-num">#</th>
                  <th>Hall Ticket No.</th>
                  <th>Examination</th>
                  <th>Semester</th>
                  <th className="sht-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {publishedTickets.map((ticket, idx) => {
                  const exam = ticket.exam || {};
                  return (
                    <tr key={ticket.documentId}>
                      <td className="sht-td-num">{idx + 1}</td>
                      <td>
                        <span className="sht-ticket-no">{ticket.hallTicketNo || "\u2014"}</span>
                      </td>
                      <td className="sht-td-exam">{exam.examName || "Semester Exam"}</td>
                      <td>{exam.Semester || "\u2014"}</td>
                      <td className="sht-td-actions">
                        <button
                          type="button"
                          className="sht-btn sht-btn-preview sht-btn-sm"
                          onClick={() => handlePreview(ticket)}
                        >
                          <HiOutlineEye size={13} /> Preview
                        </button>
                        <PDFDownloadLink
                          document={
                            <HallTicketPDF
                              ticket={ticket}
                              student={ticket.students_admission || student}
                              logoUrl={logoBase64 || logoUrl}
                              collegeAddress={collegeAddress}
                            />
                          }
                          fileName={`HallTicket_${ticket.hallTicketNo || "ticket"}.pdf`}
                          style={{ textDecoration: "none" }}
                        >
                          {({ loading: pdfLoading }) => (
                            <button
                              type="button"
                              className="sht-btn sht-btn-download sht-btn-sm"
                              disabled={pdfLoading}
                            >
                              <HiOutlineArrowDownTray size={13} />
                              {pdfLoading ? "Generating..." : "Download"}
                            </button>
                          )}
                        </PDFDownloadLink>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PDF Preview Modal */}
      {showPreview && selectedTicket && (
        <div className="sht-overlay" onClick={handleClosePreview}>
          <div className="sht-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sht-preview-header">
              <div className="sht-preview-header-left">
                <HiOutlineDocumentCheck size={18} />
                <span>Hall Ticket Preview</span>
              </div>
              <div className="sht-preview-header-right">
                <PDFDownloadLink
                  document={
                    <HallTicketPDF
                      ticket={selectedTicket}
                      student={selectedTicket.students_admission || student}
                      logoUrl={logoBase64 || logoUrl}
                      collegeAddress={collegeAddress}
                    />
                  }
                  fileName={`HallTicket_${selectedTicket.hallTicketNo || "ticket"}.pdf`}
                  style={{ textDecoration: "none" }}
                >
                  {({ loading: pdfLoading }) => (
                    <button
                      type="button"
                      className="sht-btn sht-btn-download"
                      disabled={pdfLoading}
                    >
                      <HiOutlineArrowDownTray size={14} />
                      {pdfLoading ? "Generating..." : "Download PDF"}
                    </button>
                  )}
                </PDFDownloadLink>
                <button
                  type="button"
                  className="sht-preview-close"
                  onClick={handleClosePreview}
                >
                  <HiOutlineXMark size={20} />
                </button>
              </div>
            </div>
            <div className="sht-preview-body">
              <PDFViewer width="100%" height="100%" showToolbar={false}>
                <HallTicketPDF
                  ticket={selectedTicket}
                  student={selectedTicket.students_admission || student}
                  logoUrl={logoBase64 || logoUrl}
                  collegeAddress={collegeAddress}
                />
              </PDFViewer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

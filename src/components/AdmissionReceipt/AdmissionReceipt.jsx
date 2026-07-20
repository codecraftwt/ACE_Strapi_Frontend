import { useEffect, useState } from "react";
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

const PRIMARY = "#0F172A";
const SECONDARY = "#475569";
const BORDER = "#D1D5DB";
const ACCENT = "#C9A227";
const WHITE = "#ffffff";

const s = StyleSheet.create({
  page: {
    padding: 0,
    fontFamily: "Helvetica",
    backgroundColor: WHITE,
  },
  pageBorder: {
    position: "absolute",
    top: 18,
    left: 18,
    right: 18,
    bottom: 18,
    borderWidth: 1.5,
    borderColor: BORDER,
    borderStyle: "solid",
  },
  watermark: {
    position: "absolute",
    top: "58%",
    left: "50%",
    width: 280,
    height: 280,
    marginLeft: -140,
    marginTop: -140,
    opacity: 0.20,
    objectFit: "contain",
    transform: "rotate(-35deg)",
  },
  body: {
    padding: "38 42 28",
  },

  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  logo: {
    width: 72,
    height: 72,
    objectFit: "contain",
  },
  logoFallback: {
    width: 72,
    height: 72,
    backgroundColor: PRIMARY,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  logoFallbackText: {
    color: ACCENT,
    fontSize: 22,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
  },
  headerText: {
    flex: 1,
    marginLeft: 16,
  },
  collegeName: {
    fontSize: 22,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: PRIMARY,
    textAlign: "center",
    lineHeight: 1.2,
  },
  collegeSub: {
    fontSize: 13,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: PRIMARY,
    textAlign: "center",
    marginTop: 1,
  },
  collegeAddress: {
    fontSize: 8,
    color: SECONDARY,
    textAlign: "center",
    marginTop: 3,
    lineHeight: 1.3,
  },
  headerSpacer: {
    width: 72,
  },

  /* Divider */
  divider: {
    height: 1,
    backgroundColor: BORDER,
    marginBottom: 16,
  },
  dividerAccent: {
    height: 1.5,
    backgroundColor: ACCENT,
    marginBottom: 16,
  },

  /* Title */
  title: {
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: PRIMARY,
    textAlign: "center",
    marginBottom: 10,
    letterSpacing: 1.5,
  },

  /* Meta row */
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
    paddingHorizontal: 8,
  },
  metaLabel: {
    fontSize: 10,
    color: SECONDARY,
  },
  metaValue: {
    fontSize: 10,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: PRIMARY,
  },

  /* Section */
  section: {
    borderWidth: 1,
    borderColor: BORDER,
    borderStyle: "solid",
    marginBottom: 14,
  },
  sectionHeader: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: WHITE,
    letterSpacing: 1,
  },
  sectionBody: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  /* Info rows */
  infoRow: {
    flexDirection: "row",
    marginBottom: 6,
    alignItems: "flex-start",
  },
  infoRowLast: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  infoLabel: {
    width: 90,
    fontSize: 10,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: SECONDARY,
  },
  infoValue: {
    flex: 1,
    fontSize: 10,
    color: PRIMARY,
  },

  /* Photo */
  photoSection: {
    flexDirection: "row",
  },
  photoBox: {
    width: 75,
    height: 90,
    borderWidth: 1,
    borderColor: BORDER,
    borderStyle: "solid",
    marginLeft: "auto",
    marginTop: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  photoImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  photoPlaceholder: {
    fontSize: 8,
    color: SECONDARY,
    textAlign: "center",
  },

  /* Footer - pinned to bottom */
  footer: {
    position: "absolute",
    bottom: 26,
    left: 42,
    right: 42,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    borderTopStyle: "solid",
    alignItems: "center",
  },
  footerName: {
    fontSize: 8,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: SECONDARY,
    marginBottom: 2,
  },
  footerSub: {
    fontSize: 8,
    color: SECONDARY,
    marginBottom: 1,
  },
});

function formatDate(dateStr) {
  if (!dateStr) return "\u2014";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];
  return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1]} ${parts[0]}`;
}

function Row({ label, value, last }) {
  return (
    <View style={last ? s.infoRowLast : s.infoRow}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={s.infoValue}>{value || "\u2014"}</Text>
    </View>
  );
}

function ReceiptDocument({ applicationId, name, email, phone, dob, gender, address, department, course, photo, logo, collegeAddress }) {
  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
  const admissionYear = dob ? String(new Date(dob).getFullYear() + 18).slice(0, 4) : String(now.getFullYear());

  return (
    <Document>
      <Page size="A4" style={s.page}>
        <View style={s.pageBorder} />
        {logo ? <Image src={logo} style={s.watermark} /> : null}

        <View style={s.body}>
          {/* Header */}
          <View style={s.header}>
            {logo ? (
              <Image src={logo} style={s.logo} />
            ) : (
              <View style={s.logoFallback}>
                <Text style={s.logoFallbackText}>AC</Text>
              </View>
            )}
            <View style={s.headerText}>
              <Text style={s.collegeName}>AURORA COLLEGE</Text>
              <Text style={s.collegeSub}>OF ENGINEERING & TECHNOLOGY</Text>
              <Text style={s.collegeAddress}>
                {collegeAddress || ""}
              </Text>
            </View>
            <View style={s.headerSpacer} />
          </View>

          <View style={s.divider} />

          {/* Title */}
          <Text style={s.title}>ADMISSION APPLICATION RECEIPT</Text>

          {/* Meta */}
          <View style={s.metaRow}>
            <View>
              <Text style={s.metaLabel}>
                Application ID :{" "}
                <Text style={s.metaValue}>{applicationId}</Text>
              </Text>
            </View>
            <View>
              <Text style={s.metaLabel}>
                Date :{" "}
                <Text style={s.metaValue}>{dateStr}</Text>
              </Text>
            </View>
          </View>

          {/* Section 1 - Personal */}
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>PERSONAL INFORMATION</Text>
            </View>
            <View style={s.sectionBody}>
              <View style={s.photoSection}>
                <View style={{ flex: 1 }}>
                  <Row label="Full Name" value={name} />
                  <Row label="Email" value={email} />
                  <Row label="Phone" value={phone} />
                  <Row label="DOB" value={formatDate(dob)} />
                  <Row label="Gender" value={gender} />
                  <Row label="Address" value={address} last />
                </View>
                <View style={s.photoBox}>
                  {photo ? (
                    <Image src={photo} style={s.photoImg} />
                  ) : (
                    <Text style={s.photoPlaceholder}>Photo</Text>
                  )}
                </View>
              </View>
            </View>
          </View>

          {/* Section 2 - Academic */}
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>ACADEMIC INFORMATION</Text>
            </View>
            <View style={s.sectionBody}>
              <Row label="Department" value={department} />
              <Row label="Course" value={course} />
              <Row label="Admission Year" value={admissionYear} />
              <Row label="Status" value="Pending" last />
            </View>
          </View>
        </View>

        {/* Footer - pinned absolute bottom */}
        <View style={s.footer}>
          <Text style={s.footerName}>Aurora College of Engineering & Technology</Text>
          <Text style={s.footerSub}>Official Admission Application Receipt</Text>
          <Text style={s.footerSub}>Computer Generated Document</Text>
        </View>
      </Page>
    </Document>
  );
}

export default function AdmissionReceipt({ applicationId, name, email, phone, dob, gender, address, department, course, photo, logo, collegeAddress, className = "" }) {
  const [logoBase64, setLogoBase64] = useState("");
  const [photoBase64, setPhotoBase64] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const toBase64 = (url, setter) => {
    if (!url) return;
    if (url.startsWith("data:")) { setter(url); return; }
    fetch(url)
      .then((r) => { if (!r.ok) throw new Error("fetch failed"); return r.blob(); })
      .then((blob) => { const reader = new FileReader(); reader.onloadend = () => setter(reader.result); reader.readAsDataURL(blob); })
      .catch(() => setter(url));
  };

  useEffect(() => { toBase64(logo, setLogoBase64); }, [logo]);
  useEffect(() => { toBase64(photo, setPhotoBase64); }, [photo]);

  const docProps = { applicationId, name, email, phone, dob, gender, address, department, course, photo: photoBase64, logo: logoBase64, collegeAddress };

  return (
    <>
      <button
        type="button"
        className={`af-btn af-btn-download ${className}`}
        onClick={() => setShowPreview(true)}
      >
        Download Official Receipt
      </button>

      {showPreview && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={() => setShowPreview(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "900px",
              height: "90vh",
              background: "#fff",
              borderRadius: "8px",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 16px",
                borderBottom: "1px solid #e5e7eb",
                background: "#f9fafb",
              }}
            >
              <span style={{ fontSize: "14px", fontWeight: 600, color: "#0F172A" }}>
                Admission Receipt Preview
              </span>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <PDFDownloadLink
                  document={<ReceiptDocument {...docProps} />}
                  fileName={`Admission_Receipt_${applicationId || "record"}.pdf`}
                  style={{ textDecoration: "none" }}
                >
                  {({ loading }) => (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "6px 16px",
                        borderRadius: "4px",
                        background: "#0F172A",
                        color: "#fff",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: loading ? "not-allowed" : "pointer",
                        opacity: loading ? 0.6 : 1,
                      }}
                    >
                      {loading ? "Generating..." : "Download PDF"}
                    </span>
                  )}
                </PDFDownloadLink>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#6b7280",
                    fontSize: "20px",
                    lineHeight: 1,
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <PDFViewer width="100%" height="100%" showToolbar={false}>
                <ReceiptDocument {...docProps} />
              </PDFViewer>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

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
  },
  watermark: {
    position: "absolute",
    top: "58%",
    left: "50%",
    width: 280,
    height: 280,
    marginLeft: -140,
    marginTop: -140,
    opacity: 0.15,
    objectFit: "contain",
    transform: "rotate(-35deg)",
  },
  body: {
    padding: "38 42 28",
  },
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
  title: {
    fontSize: 16,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: PRIMARY,
    textAlign: "center",
    marginBottom: 14,
    letterSpacing: 1.5,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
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
  section: {
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 12,
  },
  sectionHeader: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: WHITE,
    letterSpacing: 1,
  },
  sectionBody: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 5,
    alignItems: "flex-start",
  },
  infoRowLast: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  infoLabel: {
    width: 110,
    fontSize: 9,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: SECONDARY,
  },
  infoValue: {
    flex: 1,
    fontSize: 9,
    color: PRIMARY,
  },
  feeTable: {
    marginTop: 4,
    borderWidth: 1,
    borderColor: BORDER,
  },
  feeRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  feeRowLast: {
    flexDirection: "row",
  },
  feeLabel: {
    flex: 1,
    fontSize: 9,
    paddingHorizontal: 10,
    paddingVertical: 5,
    color: PRIMARY,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
  },
  feeAmount: {
    width: 100,
    fontSize: 9,
    paddingHorizontal: 10,
    paddingVertical: 5,
    textAlign: "right",
    color: PRIMARY,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
  },
  feeTotal: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: "bold",
    fontFamily: "Helvetica-Bold",
    color: "#059669",
  },
  footer: {
    position: "absolute",
    bottom: 26,
    left: 42,
    right: 42,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: BORDER,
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
  const d = new Date(dateStr);
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function FeeRow({ label, amount, last }) {
  return (
    <View style={last ? s.feeRowLast : s.feeRow}>
      <Text style={s.feeLabel}>{label}</Text>
      <Text style={s.feeAmount}>₹{amount != null ? Number(amount).toLocaleString() : "0"}</Text>
    </View>
  );
}

function InfoRow({ label, value, last }) {
  return (
    <View style={[s.infoRow, last && { marginBottom: 0 }]}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={s.infoValue}>{value != null ? String(value) : "\u2014"}</Text>
    </View>
  );
}

function ReceiptDocument({ receipt, student, collegeName, collegeAddress, logo }) {
  const now = receipt.paymentDate ? new Date(receipt.paymentDate) : new Date();
  const dateStr = formatDate(receipt.paymentDate || now.toISOString().split("T")[0]);

  return (
    <Document>
      <Page size="A4" style={s.page}>
        <View style={s.pageBorder} />
        {logo ? <Image src={logo} style={s.watermark} /> : null}

        <View style={s.body}>
          <View style={s.header}>
            {logo ? (
              <Image src={logo} style={s.logo} />
            ) : (
              <View style={s.logoFallback}>
                <Text style={s.logoFallbackText}>AC</Text>
              </View>
            )}
            <View style={s.headerText}>
              <Text style={s.collegeName}>{collegeName || "COLLEGE NAME"}</Text>
              <Text style={s.collegeSub}>OF ENGINEERING & TECHNOLOGY</Text>
              <Text style={s.collegeAddress}>{collegeAddress || ""}</Text>
            </View>
            <View style={s.headerSpacer} />
          </View>

          <View style={s.divider} />

          <Text style={s.title}>FEE PAYMENT RECEIPT</Text>

          <View style={s.metaRow}>
            <View>
              <Text style={s.metaLabel}>
                Receipt No : <Text style={s.metaValue}>{receipt.receiptNumber || "\u2014"}</Text>
              </Text>
            </View>
            <View>
              <Text style={s.metaLabel}>
                Date : <Text style={s.metaValue}>{dateStr}</Text>
              </Text>
            </View>
          </View>

          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>STUDENT INFORMATION</Text>
            </View>
            <View style={s.sectionBody}>
              <InfoRow label="Student Name" value={student?.fullName} />
              <InfoRow label="Application ID" value={student?.applicationID} />
              <InfoRow label="Department" value={student?.department?.deptName} />
              <InfoRow label="Course" value={student?.course?.courseName} />
              <InfoRow label="Category" value={student?.studnetCategory} last />
            </View>
          </View>

          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>FEE DETAILS</Text>
            </View>
            <View style={s.sectionBody}>
              <View style={s.feeTable}>
                <FeeRow label="Base Fee" amount={receipt.baseFee} />
                <FeeRow label="Reimbursement" amount={receipt.reimbursementAmount} />
                <FeeRow label="Exam Fee" amount={receipt.examFee} />
                <FeeRow label="Development Fee" amount={receipt.developmentFee} />
                <FeeRow label="Library Fee" amount={receipt.libraryFee} />
                <FeeRow label="Gymkhana Fee" amount={receipt.gymkhanaFee} last />
              </View>

              <View style={[s.feeTable, { marginTop: 8 }]}>
                <View style={[s.feeRow, s.feeTotal]}>
                  <Text style={s.feeLabel}>Total Payable</Text>
                  <Text style={s.feeAmount}>₹{Number(receipt.totalPayableFee || 0).toLocaleString()}</Text>
                </View>
                <View style={s.feeRow}>
                  <Text style={s.feeLabel}>Previous Paid</Text>
                  <Text style={s.feeAmount}>₹{Number(receipt.previousPaidFee || 0).toLocaleString()}</Text>
                </View>
                <View style={[s.feeRow, { backgroundColor: "#ECFDF5" }]}>
                  <Text style={s.feeLabel}>Current Payment</Text>
                  <Text style={[s.feeAmount, { color: "#059669" }]}>₹{Number(receipt.currentPaymentAmount || receipt.paymentAmount || 0).toLocaleString()}</Text>
                </View>
                <View style={s.feeRow}>
                  <Text style={s.feeLabel}>Total Paid</Text>
                  <Text style={[s.feeAmount, { color: "#059669" }]}>₹{Number(receipt.totalPaidFee || 0).toLocaleString()}</Text>
                </View>
                <View style={[s.feeRowLast, s.feeTotal]}>
                  <Text style={s.feeLabel}>Remaining</Text>
                  <Text style={[s.feeAmount, { color: (receipt.remainingFee || 0) > 0 ? "#DC2626" : "#059669" }]}>
                    ₹{Number(receipt.remainingFee || 0).toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>PAYMENT INFORMATION</Text>
            </View>
            <View style={s.sectionBody}>
              <InfoRow label="Payment Method" value={receipt.Paymethod} />
              <InfoRow label="Payment Date" value={dateStr} />
              <InfoRow
                label="Payment Status"
                value={(receipt.remainingFee || 0) <= 0 ? "Paid" : "Partial"}
                last
              />
            </View>
          </View>
        </View>

        <View style={s.footer}>
          <Text style={s.footerName}>{collegeName || "College"} of Engineering & Technology</Text>
          <Text style={s.footerSub}>Official Fee Payment Receipt</Text>
          <Text style={s.footerSub}>Computer Generated Document</Text>
        </View>
      </Page>
    </Document>
  );
}

export default function FeeReceiptPDF({ receipt, student, collegeName, collegeAddress, logo, buttonLabel }) {
  const [logoBase64, setLogoBase64] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!logo) return;
    if (logo.startsWith("data:")) {
      setLogoBase64(logo);
      return;
    }
    fetch(logo)
      .then((r) => {
        if (!r.ok) throw new Error("fetch failed");
        return r.blob();
      })
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => setLogoBase64(reader.result);
        reader.readAsDataURL(blob);
      })
      .catch(() => setLogoBase64(logo));
  }, [logo]);

  const docProps = { receipt, student, collegeName, collegeAddress, logo: logoBase64 };

  return (
    <>
      <button
        type="button"
        className="sa-btn sa-btn-download"
        onClick={() => setShowPreview(true)}
        style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12 }}
      >
        {buttonLabel || "View Receipt"}
      </button>

      {showPreview && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.6)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
          }}
          onClick={() => setShowPreview(false)}
        >
          <div
            style={{
              width: "100%", maxWidth: "900px", height: "90vh", background: "#fff",
              borderRadius: "8px", overflow: "hidden", display: "flex", flexDirection: "column",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "12px 16px", borderBottom: "1px solid #e5e7eb", background: "#f9fafb",
              }}
            >
              <span style={{ fontSize: "14px", fontWeight: 600, color: "#0F172A" }}>
                Fee Receipt Preview
              </span>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <PDFDownloadLink
                  document={<ReceiptDocument {...docProps} />}
                  fileName={`Fee_Receipt_${receipt.receiptNumber || "record"}.pdf`}
                  style={{ textDecoration: "none" }}
                >
                  {({ loading }) => (
                    <span
                      style={{
                        display: "inline-flex", alignItems: "center", gap: "6px",
                        padding: "6px 16px", borderRadius: "4px", background: "#0F172A",
                        color: "#fff", fontSize: "13px", fontWeight: 600,
                        cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.6 : 1,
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
                    background: "none", border: "none", cursor: "pointer", padding: "4px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#6b7280", fontSize: "20px", lineHeight: 1,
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

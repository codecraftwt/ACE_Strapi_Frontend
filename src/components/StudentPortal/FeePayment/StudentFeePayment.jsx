import { useState, useEffect } from "react";
import axios from "axios";
import {
  HiOutlineExclamationTriangle,
  HiOutlineCheckCircle,
  HiOutlineDocumentText,
} from "react-icons/hi2";
import config from "../../../config";
import { toAbsoluteUrl } from "../../../utils/media.js";
import FeeReceiptPDF from "../../FeeReceipt/FeeReceiptPDF";

export default function StudentFeePayment({ student }) {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feeBreakdown, setFeeBreakdown] = useState(null);
  const [logoUrl, setLogoUrl] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [collegeAddress, setCollegeAddress] = useState("");

  const studentDocId = student.documentId;
  const needsCategory = !student.studnetCategory;

  const totalPayable = Number(student.totalPayableFee || 0);
  const totalPaid = Number(student.totalPaidFee || 0);
  const remaining = Number(student.remainingFee || 0);
  const paymentStatus = student.paymentStatus || "Pending";
  const paidPercent = totalPayable > 0 ? Math.min(100, (totalPaid / totalPayable) * 100) : 0;
  const isFullyPaid = remaining <= 0 && totalPayable > 0;

  useEffect(() => {
    if (!needsCategory && studentDocId) {
      loadReceipts();
      loadFeeBreakdown();
    }
    Promise.all([
      axios.get(`${config.BASE_URL}/api/Navbars?populate=*`).catch(() => ({ data: { data: [] } })),
      axios.get(`${config.BASE_URL}/api/contact`).catch(() => ({ data: { data: {} } })),
    ]).then(([navRes, contactRes]) => {
      const nav = navRes?.data?.data?.[0];
      if (nav) {
        setCollegeName(nav.collegeName || "");
        const logo = nav.logo?.url || nav.Logo?.url;
        if (logo) setLogoUrl(toAbsoluteUrl(logo));
      }
      setCollegeAddress(contactRes?.data?.data?.address || "");
    });
  }, [studentDocId, needsCategory]);

  const loadReceipts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/fee-receipts?filters[students_admission][documentId][$eq]=${studentDocId}&sort[0]=createdAt:desc&pagination[pageSize]=9999`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
      );
      setReceipts(res?.data?.data || []);
    } catch {
      setReceipts([]);
    } finally {
      setLoading(false);
    }
  };

  const loadFeeBreakdown = async () => {
    try {
      const token = localStorage.getItem("jwt");
      const courseId = student.course?.documentId || student.course?.id;
      const category = student.studnetCategory;
      if (!token || !courseId || !category) return;

      const [feeRes, courseRes] = await Promise.all([
        axios.get(
          `${config.BASE_URL}/api/fee-structures?filters[course][documentId][$eq]=${courseId}&filters[studnetCategory][$eq]=${category}&populate=*&pagination[pageSize]=1`,
          { headers: { Authorization: `Bearer ${token}` } }
        ),
        axios.get(`${config.BASE_URL}/api/courses/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const feeData = feeRes?.data?.data?.[0];
      const courseData = courseRes?.data?.data;
      if (feeData && courseData) {
        setFeeBreakdown({
          baseFee: Number(courseData.baseFeeAmount || 0),
          reimbursementAmount: Number(feeData.reimbursementAmount || 0),
          examFee: Number(feeData.examFee || 0),
          developmentFee: Number(feeData.developmentFee || 0),
          labBreakageFee: Number(feeData.labBreakageFee || 0),
          libraryFee: Number(feeData.libraryFee || 0),
          gymkhanaFee: Number(feeData.gymkhanaFee || 0),
        });
      }
    } catch {
      // fee breakdown unavailable
    }
  };

  if (needsCategory) {
    return (
      <div className="sp-status-banner" style={{ background: "#fef3c7", borderColor: "#fde68a" }}>
        <HiOutlineExclamationTriangle style={{ color: "#d97706", width: 28, height: 28 }} />
        <div className="sp-status-info">
          <div className="sp-status-label" style={{ color: "#d97706" }}>Category Not Set</div>
          <div className="sp-status-desc">Please set your student category in My Info.</div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="fd-loading" style={{ padding: 60 }}>
        <div className="fd-spinner" />
        <p style={{ color: "var(--fd-text-secondary)", margin: "12px 0 0" }}>Loading payment details...</p>
      </div>
    );
  }

  const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString()}`;
  const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "\u2014";

  const statusBadgeClass = `fee-status-badge fee-status-badge--${paymentStatus.toLowerCase()}`;

  return (
    <div className="fee-page">

      <div className="fee-header">
        <div className="fee-header-left">
          <h2>Fee Account</h2>
          <p>View fee details, payment status, and receipt history.</p>
        </div>
        <div className={statusBadgeClass}>
          <HiOutlineCheckCircle style={{ width: 14, height: 14 }} />
          {paymentStatus}
        </div>
      </div>

      <div className="sp-section-card">
        <div className="sp-section-header">
          <HiOutlineDocumentText style={{ width: 15, height: 15 }} />
          <span>Fee Summary</span>
        </div>
        <div className="sp-section-body" style={{ padding: 0 }}>
          <div className="fee-summary-grid">
            <div className="fee-summary-item">
              <div className="fee-summary-label">Total Course Fee</div>
              <div className="fee-summary-value">{formatCurrency(totalPayable)}</div>
            </div>
            <div className="fee-summary-item">
              <div className="fee-summary-label">Total Paid</div>
              <div className="fee-summary-value fee-summary-value--paid">{formatCurrency(totalPaid)}</div>
            </div>
            <div className="fee-summary-item">
              <div className="fee-summary-label">Remaining Amount</div>
              <div className={`fee-summary-value ${remaining > 0 ? "fee-summary-value--due" : ""}`}>
                {remaining > 0 ? formatCurrency(remaining) : "\u2014"}
              </div>
            </div>
            <div className="fee-summary-item">
              <div className="fee-summary-label">Payment Status</div>
              <div className={`fee-summary-value ${isFullyPaid ? "fee-summary-value--paid" : remaining > 0 ? "fee-summary-value--due" : ""}`}>
                {isFullyPaid ? "Paid" : paymentStatus}
              </div>
            </div>
          </div>
        </div>
      </div>

      {feeBreakdown && (
        <div className="sp-section-card">
          <div className="sp-section-header">
            <HiOutlineDocumentText style={{ width: 15, height: 15 }} />
            <span>Fee Breakdown</span>
          </div>
          <div className="sp-section-body" style={{ padding: 0 }}>
            <table className="fee-table">
              <tbody>
                {[
                  { label: "Base Fee", value: feeBreakdown.baseFee },
                  { label: "Reimbursement Amount", value: feeBreakdown.reimbursementAmount },
                  { label: "Exam Fee", value: feeBreakdown.examFee },
                  { label: "Development Fee", value: feeBreakdown.developmentFee },
                  { label: "Library Fee", value: feeBreakdown.libraryFee },
                  { label: "Gymkhana Fee", value: feeBreakdown.gymkhanaFee },
                ].map((row, i) => (
                  <tr key={i}>
                    <td>{row.label}</td>
                    <td className="fee-amount">{formatCurrency(row.value)}</td>
                  </tr>
                ))}
                <tr className="fee-total">
                  <td>Final Payable Fee</td>
                  <td className="fee-amount">{formatCurrency(totalPayable)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="sp-section-card">
        <div className="sp-section-header">
          <HiOutlineDocumentText style={{ width: 15, height: 15 }} />
          <span>Payment History ({receipts.length})</span>
        </div>
        {receipts.length === 0 ? (
          <div className="fee-empty">
            <HiOutlineDocumentText className="fee-empty-icon" />
            <p className="fee-empty-title">No payment records yet</p>
            <p className="fee-empty-desc">Payments recorded by faculty will appear here.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="fee-history-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Receipt Number</th>
                  <th>Payment Date</th>
                  <th>Payment Method</th>
                  <th style={{ textAlign: "right" }}>Amount</th>
                  <th style={{ textAlign: "center" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {receipts.map((r, i) => (
                  <tr key={r.documentId || r.id}>
                    <td style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600 }}>{receipts.length - i}</td>
                    <td className="fee-receipt-no">{r.receiptNumber || "\u2014"}</td>
                    <td style={{ fontSize: 12, color: "#475569" }}>{formatDate(r.paymentDate)}</td>
                    <td><span className="fee-method-badge">{r.Paymethod || "\u2014"}</span></td>
                    <td style={{ textAlign: "right", fontWeight: 700 }}>{formatCurrency(r.currentPaymentAmount || r.paymentAmount)}</td>
                    <td style={{ textAlign: "center" }}>
                      <FeeReceiptPDF
                        receipt={r}
                        student={student}
                        collegeName={collegeName}
                        collegeAddress={collegeAddress}
                        logo={logoUrl}
                        buttonLabel="Download"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {receipts.length > 0 && isFullyPaid && (
        <div className="fee-paid-banner">
          <HiOutlineCheckCircle style={{ width: 14, height: 14, flexShrink: 0 }} />
          No outstanding dues. All fees have been paid.
        </div>
      )}

    </div>
  );
}

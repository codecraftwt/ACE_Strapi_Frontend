import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlineMagnifyingGlass,
  HiOutlineFunnel,
  HiOutlineCalendarDays,
  HiOutlineDocumentText,
  HiOutlineClipboardDocumentList,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineXCircle,
  HiOutlineXMark,
  HiOutlineUser,
  HiOutlineCurrencyDollar,
} from "react-icons/hi2";
import config from "../../../config";
import usePermissions from "../../../hooks/usePermissions";
import "./HODLeave.css";

const extractBlocksText = (blocks) => {
  if (!blocks || !Array.isArray(blocks)) return "";
  return blocks
    .map((b) => b.children?.map((c) => c.text).join("") || "")
    .join("\n");
};

const toBlocks = (text) => {
  if (!text || !text.trim()) return null;
  return [
    {
      type: "paragraph",
      children: [{ type: "text", text: text.trim() }],
    },
  ];
};

const STATUS_CONFIG = {
  Pending: { icon: HiOutlineClock, className: "hl-status-pending" },
  Approved: { icon: HiOutlineCheckCircle, className: "hl-status-approved" },
  Rejected: { icon: HiOutlineXCircle, className: "hl-status-rejected" },
};

const calcNoOfDays = (start, end) => {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  return Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
};

const getBalanceForFaculty = (balances, facultyDocId) => {
  return balances.find((b) => b.faculty?.documentId === facultyDocId) || null;
};

export default function HODLeave({ faculty }) {
  const [leaves, setLeaves] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [rejectModal, setRejectModal] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [approveModal, setApproveModal] = useState(false);
  const [approveTarget, setApproveTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const { canUpdate } = usePermissions();

  const deptDocId = faculty?.department?.documentId;
  const deptName = faculty?.department?.deptName || "—";

  const canApproveOrReject = canUpdate("api::faculty-leave");

  useEffect(() => {
    if (deptDocId) {
      fetchLeaves();
      fetchLeaveBalances();
    }
  }, [deptDocId]);

  const fetchLeaveBalances = async () => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) return;
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/leave-balances?populate=*&filters[faculty][department][documentId][$eq]=${deptDocId}&filters[year][$eq]=${new Date().getFullYear()}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLeaveBalances(res?.data?.data || []);
    } catch (err) {
      console.error("Fetch leave balances error:", err);
    }
  };

  const fetchLeaves = async () => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/faculty-leaves?populate=*&filters[faculty][department][documentId][$eq]=${deptDocId}&sort[0]=appliedOn:desc`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLeaves(res?.data?.data || []);
    } catch (err) {
      console.error("Fetch leaves error:", err);
      toast.error("Failed to load leaves.");
    } finally {
      setLoading(false);
    }
  };

  const openRejectModal = (leave) => {
    setRejectTarget(leave);
    setRejectRemarks("");
    setRejectModal(true);
  };

  const closeRejectModal = () => {
    setRejectModal(false);
    setRejectTarget(null);
    setRejectRemarks("");
  };

  const openApproveModal = (leave) => {
    setApproveTarget(leave);
    setApproveModal(true);
  };

  const closeApproveModal = () => {
    setApproveModal(false);
    setApproveTarget(null);
  };

  const handleApprove = async () => {
    if (!approveTarget) return;
    const token = localStorage.getItem("jwt");
    if (!token) return;

    const leave = approveTarget;
    const docId = leave.documentId || leave.id;
    const facultyDocId = leave.faculty?.documentId;
    const noOfDays = calcNoOfDays(leave.startDate, leave.endDate);

    setSaving(true);
    try {
      const balance = getBalanceForFaculty(leaveBalances, facultyDocId);
      let paymentStatus = "Paid";

      if (balance) {
        const balDocId = balance.documentId || balance.id;
        if (balance.paidLeavesRemaining >= noOfDays) {
          paymentStatus = "Paid";
          await axios.put(
            `${config.BASE_URL}/api/leave-balances/${balDocId}`,
            {
              data: {
                paidLeavesRemaining: balance.paidLeavesRemaining - noOfDays,
              },
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );
        } else {
          paymentStatus = "Unpaid";
          await axios.put(
            `${config.BASE_URL}/api/leave-balances/${balDocId}`,
            {
              data: {
                unpaidLeavesTaken: balance.unpaidLeavesTaken + noOfDays,
              },
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );
        }
      }

      await axios.put(
        `${config.BASE_URL}/api/faculty-leaves/${docId}`,
        {
          data: {
            leaveStatus: "Approved",
            noOfDays,
            paymentStatus,
            remarks: null,
          },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(`Leave approved for ${leave.faculty?.Name || "faculty"} (${noOfDays} day${noOfDays !== 1 ? "s" : ""}, ${paymentStatus}).`);
      closeApproveModal();
      fetchLeaves();
      fetchLeaveBalances();
    } catch (err) {
      const status = err.response?.status;
      if (status === 403) {
        toast.error("You do not have permission. Contact admin.");
      } else {
        toast.error("Failed to approve leave.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;

    const token = localStorage.getItem("jwt");
    if (!token) return;

    setSaving(true);
    try {
      const docId = rejectTarget.documentId || rejectTarget.id;
      await axios.put(
        `${config.BASE_URL}/api/faculty-leaves/${docId}`,
        {
          data: {
            leaveStatus: "Rejected",
            remarks: toBlocks(rejectRemarks),
          },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Leave rejected for ${rejectTarget.faculty?.Name || "faculty"}.`);
      closeRejectModal();
      fetchLeaves();
    } catch (err) {
      const status = err.response?.status;
      if (status === 403) {
        toast.error("You do not have permission. Contact admin.");
      } else {
        toast.error("Failed to reject leave.");
      }
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    let result = leaves;
    if (filterStatus !== "All") {
      result = result.filter((l) => l.leaveStatus === filterStatus);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) =>
          (l.LeaveType || "").toLowerCase().includes(q) ||
          (l.leaveStatus || "").toLowerCase().includes(q) ||
          (l.faculty?.Name || "").toLowerCase().includes(q)
      );
    }
    return result;
  }, [leaves, search, filterStatus]);

  const summary = useMemo(() => {
    const total = leaves.length;
    const pending = leaves.filter((l) => l.leaveStatus === "Pending").length;
    const approved = leaves.filter((l) => l.leaveStatus === "Approved").length;
    const rejected = leaves.filter((l) => l.leaveStatus === "Rejected").length;
    return { total, pending, approved, rejected };
  }, [leaves]);

  if (loading) {
    return (
      <div className="hl-page">
        <div className="hl-loader">
          <div className="hl-spinner" />
          <p>Loading leaves...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="hl-page">
      <div className="hl-header">
        <div>
          <span className="hl-kicker">HOD Panel</span>
          <h2>Faculty Leaves</h2>
          <p className="hl-subtitle">
            Review and manage leave applications from {deptName} department.
          </p>
        </div>
      </div>

      <div className="hl-summary">
        <div className="hl-summary-card">
          <HiOutlineClipboardDocumentList />
          <div>
            <span>Total</span>
            <strong>{summary.total}</strong>
          </div>
        </div>
        <div className="hl-summary-card hl-summary-pending">
          <HiOutlineClock />
          <div>
            <span>Pending</span>
            <strong>{summary.pending}</strong>
          </div>
        </div>
        <div className="hl-summary-card hl-summary-approved">
          <HiOutlineCheckCircle />
          <div>
            <span>Approved</span>
            <strong>{summary.approved}</strong>
          </div>
        </div>
        <div className="hl-summary-card hl-summary-rejected">
          <HiOutlineXCircle />
          <div>
            <span>Rejected</span>
            <strong>{summary.rejected}</strong>
          </div>
        </div>
      </div>

      <div className="hl-toolbar">
        <div className="hl-search">
          <HiOutlineMagnifyingGlass />
          <input
            type="text"
            placeholder="Search by name, type or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="hl-filters">
          {["All", "Pending", "Approved", "Rejected"].map((s) => (
            <button
              key={s}
              type="button"
              className={`hl-filter-btn ${filterStatus === s ? "is-active" : ""}`}
              onClick={() => setFilterStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="hl-filter-pill">
          <HiOutlineFunnel />
          <span>
            {filtered.length} of {leaves.length}
          </span>
        </div>
      </div>

      <div className="hl-leaves">
        {filtered.length === 0 ? (
          <div className="hl-empty">
            <HiOutlineDocumentText />
            <h4>No leaves found</h4>
            <p>
              {search || filterStatus !== "All"
                ? "No leaves match your search or filter."
                : "No leave applications from this department yet."}
            </p>
          </div>
        ) : (
          filtered.map((leave) => (
            <HODLeaveCard
              key={leave.documentId || leave.id}
              leave={leave}
              onView={setViewTarget}
              onApprove={canApproveOrReject ? openApproveModal : null}
              onReject={canApproveOrReject ? openRejectModal : null}
              leaveBalances={leaveBalances}
              canApproveOrReject={canApproveOrReject}
            />
          ))
        )}
      </div>

      {approveModal && approveTarget && (
        <div className="hl-modal-overlay" onClick={closeApproveModal}>
          <div className="hl-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="hl-modal-close" onClick={closeApproveModal}>
              <HiOutlineXMark />
            </button>
            <div className="hl-modal-header hl-modal-header-approve">
              <h3>Approve Leave</h3>
            </div>
            <div className="hl-modal-body">
              <div className="hl-approve-info-grid">
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">Faculty</span>
                  <span className="hl-approve-value">{approveTarget.faculty?.Name || "—"}</span>
                </div>
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">Leave Type</span>
                  <span className="hl-approve-value">{approveTarget.LeaveType || "—"}</span>
                </div>
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">Start Date</span>
                  <span className="hl-approve-value">
                    {approveTarget.startDate ? new Date(approveTarget.startDate).toLocaleDateString() : "—"}
                  </span>
                </div>
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">End Date</span>
                  <span className="hl-approve-value">
                    {approveTarget.endDate ? new Date(approveTarget.endDate).toLocaleDateString() : "—"}
                  </span>
                </div>
                <div className="hl-approve-info-item hl-approve-days">
                  <span className="hl-approve-label">Total Days</span>
                  <span className="hl-approve-value hl-approve-days-num">
                    {calcNoOfDays(approveTarget.startDate, approveTarget.endDate)}
                  </span>
                </div>
              </div>
              {(() => {
                const bal = getBalanceForFaculty(leaveBalances, approveTarget.faculty?.documentId);
                const days = calcNoOfDays(approveTarget.startDate, approveTarget.endDate);
                if (!bal) return null;
                const isPaid = bal.paidLeavesRemaining >= days;
                return (
                  <div className={`hl-approve-payment-info ${isPaid ? "hl-approve-paid" : "hl-approve-unpaid"}`}>
                    <HiOutlineCurrencyDollar />
                    <span>
                      Payment: <strong>{isPaid ? "Paid" : "Unpaid"}</strong> —{" "}
                      {isPaid
                        ? `${bal.paidLeavesRemaining} paid leaves remaining → ${bal.paidLeavesRemaining - days} after approval`
                        : `Insufficient paid leaves (${bal.paidLeavesRemaining}), all ${days} days will be unpaid`}
                    </span>
                  </div>
                );
              })()}
            </div>
            <div className="hl-modal-footer">
              <button type="button" className="hl-btn hl-btn-secondary" onClick={closeApproveModal}>
                Cancel
              </button>
              <button
                type="button"
                className="hl-btn hl-btn-success"
                onClick={handleApprove}
                disabled={saving}
              >
                {saving ? "Approving..." : "Confirm Approve"}
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectModal && (
        <div className="hl-modal-overlay" onClick={closeRejectModal}>
          <div className="hl-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="hl-modal-close" onClick={closeRejectModal}>
              <HiOutlineXMark />
            </button>
            <div className="hl-modal-header">
              <h3>Reject Leave</h3>
            </div>
            <div className="hl-modal-body">
              <p className="hl-modal-info">
                Rejecting leave for <strong>{rejectTarget?.faculty?.Name || "faculty"}</strong> —{" "}
                {rejectTarget?.LeaveType || "—"}
              </p>
              <div className="hl-field">
                <label>Remarks (optional)</label>
                <textarea
                  rows={4}
                  placeholder="Reason for rejection (optional)"
                  value={rejectRemarks}
                  onChange={(e) => setRejectRemarks(e.target.value)}
                />
              </div>
            </div>
            <div className="hl-modal-footer">
              <button type="button" className="hl-btn hl-btn-secondary" onClick={closeRejectModal}>
                Cancel
              </button>
              <button
                type="button"
                className="hl-btn hl-btn-danger"
                onClick={handleReject}
                disabled={saving}
              >
                {saving ? "Rejecting..." : "Reject Leave"}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewTarget && (
        <div className="hl-modal-overlay" onClick={() => setViewTarget(null)}>
          <div className="hl-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="hl-modal-close" onClick={() => setViewTarget(null)}>
              <HiOutlineXMark />
            </button>
            <div className="hl-modal-header">
              <h3>Leave Details</h3>
            </div>
            <div className="hl-modal-body">
              <div className="hl-approve-info-grid">
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">Faculty</span>
                  <span className="hl-approve-value">{viewTarget.faculty?.Name || "—"}</span>
                </div>
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">Leave Type</span>
                  <span className="hl-approve-value">{viewTarget.LeaveType || "—"}</span>
                </div>
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">Status</span>
                  <span className="hl-approve-value">{viewTarget.leaveStatus || "—"}</span>
                </div>
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">Payment</span>
                  <span className="hl-approve-value">{viewTarget.paymentStatus || "—"}</span>
                </div>
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">Start Date</span>
                  <span className="hl-approve-value">
                    {viewTarget.startDate ? new Date(viewTarget.startDate).toLocaleDateString() : "—"}
                  </span>
                </div>
                <div className="hl-approve-info-item">
                  <span className="hl-approve-label">End Date</span>
                  <span className="hl-approve-value">
                    {viewTarget.endDate ? new Date(viewTarget.endDate).toLocaleDateString() : "—"}
                  </span>
                </div>
                <div className="hl-approve-info-item hl-approve-days">
                  <span className="hl-approve-label">Days</span>
                  <span className="hl-approve-value hl-approve-days-num">
                    {viewTarget.noOfDays || calcNoOfDays(viewTarget.startDate, viewTarget.endDate)}
                  </span>
                </div>
              </div>
              <div className="hl-field" style={{ marginTop: 8 }}>
                <label>Reason</label>
                <p className="hl-approve-value">{extractBlocksText(viewTarget.LeaveReason) || "—"}</p>
              </div>
              {extractBlocksText(viewTarget.remarks) && (
                <div className="hl-field">
                  <label>Remarks</label>
                  <p className="hl-approve-value">{extractBlocksText(viewTarget.remarks)}</p>
                </div>
              )}
            </div>
            <div className="hl-modal-footer">
              <button type="button" className="hl-btn hl-btn-secondary" onClick={() => setViewTarget(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HODLeaveCard({ leave, onView, onApprove, onReject, leaveBalances, canApproveOrReject }) {
  const [remarkExpanded, setRemarkExpanded] = useState(false);

  const st = STATUS_CONFIG[leave.leaveStatus] || STATUS_CONFIG.Pending;
  const StIcon = st.icon;
  const reasonText = extractBlocksText(leave.LeaveReason);
  const remarksText = extractBlocksText(leave.remarks);
  const facultyName = leave.faculty?.Name || "—";
  const facultyDocId = leave.faculty?.documentId;
  const start = leave.startDate
    ? new Date(leave.startDate).toLocaleDateString()
    : "—";
  const end = leave.endDate
    ? new Date(leave.endDate).toLocaleDateString()
    : "—";
  const applied = leave.appliedOn
    ? new Date(leave.appliedOn).toLocaleDateString()
    : "—";
  const isSameDay = leave.startDate === leave.endDate;
  const isPending = leave.leaveStatus === "Pending";
  const remarksLong = remarksText.length > 100;

  const balance = getBalanceForFaculty(leaveBalances, facultyDocId);

  return (
    <div className="hl-leave-card">
      <div className="hl-leave-top">
        <div className="hl-leave-left">
          <div className="hl-faculty-badge">
            <HiOutlineUser />
            {facultyName}
          </div>
          <div className="hl-leave-type-badge">{leave.LeaveType || "—"}</div>
          {leave.paymentStatus && (
            <span className={`hl-payment-badge ${leave.paymentStatus === "Paid" ? "hl-payment-paid" : "hl-payment-unpaid"}`}>
              {leave.paymentStatus}
            </span>
          )}
        </div>
        <span className={`hl-status-badge ${st.className}`}>
          <StIcon />
          {leave.leaveStatus}
        </span>
      </div>

      <div className="hl-leave-dates">
        <span>
          <HiOutlineCalendarDays />
          {isSameDay ? start : `${start} — ${end}`}
        </span>
        <span className="hl-applied-label">Applied: {applied}</span>
        {leave.noOfDays != null && (
          <span className="hl-days-label">
            {leave.noOfDays} day{leave.noOfDays !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {reasonText && <p className="hl-leave-reason">{reasonText}</p>}

      {remarksText && (
        <div className="hl-leave-remarks">
          <strong>Remarks:</strong>{" "}
          {remarksLong && !remarkExpanded
            ? `${remarksText.slice(0, 100)}...`
            : remarksText}
          {remarksLong && (
            <button
              type="button"
              className="hl-remark-toggle"
              onClick={() => setRemarkExpanded(!remarkExpanded)}
            >
              {remarkExpanded ? "Show less" : "View more"}
            </button>
          )}
        </div>
      )}

      {isPending && balance && (
        <div className="hl-balance-info">
          <HiOutlineCurrencyDollar />
          <span>Paid Remaining: <strong>{balance.paidLeavesRemaining}</strong></span>
          <span className="hl-balance-sep">|</span>
          <span>Unpaid Taken: <strong>{balance.unpaidLeavesTaken}</strong></span>
        </div>
      )}

      <div className="hl-leave-actions">
        <button
          type="button"
          className="hl-action-btn hl-action-view"
          onClick={() => onView(leave)}
        >
          View Details
        </button>
        {isPending && canApproveOrReject && (
          <>
            <button
              type="button"
              className="hl-action-btn hl-action-approve"
              onClick={() => onApprove(leave)}
            >
              <HiOutlineCheckCircle />
              Approve
            </button>
            <button
              type="button"
              className="hl-action-btn hl-action-reject"
              onClick={() => onReject(leave)}
            >
              <HiOutlineXCircle />
              Reject
            </button>
          </>
        )}
      </div>
    </div>
  );
}

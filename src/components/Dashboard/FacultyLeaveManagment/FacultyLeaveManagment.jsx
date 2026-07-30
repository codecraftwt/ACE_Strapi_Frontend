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
import "./FacultyLeaveManagment.css";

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
  Pending: { icon: HiOutlineClock, className: "flm-status-pending" },
  Approved: { icon: HiOutlineCheckCircle, className: "flm-status-approved" },
  Rejected: { icon: HiOutlineXCircle, className: "flm-status-rejected" },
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

export default function FacultyLeaveManagment({ faculty }) {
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
      <div className="flm-page">
        <div className="flm-loader">
          <div className="flm-spinner" />
          <p>Loading leaves...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flm-page">
      <div className="flm-header">
        <div>
          <span className="flm-kicker">HOD Panel</span>
          <h2>Faculty Leaves</h2>
          <p className="flm-subtitle">
            Review and manage leave applications from {deptName} department.
          </p>
        </div>
      </div>

      <div className="flm-toolbar">
        <div className="flm-search">
          <HiOutlineMagnifyingGlass />
          <input
            type="text"
            placeholder="Search by name, type or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flm-filters">
          {["All", "Pending", "Approved", "Rejected"].map((s) => (
            <button
              key={s}
              type="button"
              className={`flm-filter-btn ${filterStatus === s ? "is-active" : ""}`}
              onClick={() => setFilterStatus(s)}
            >
              {s}
              <span className="flm-tab-count">{s === "All" ? summary.total : (summary[s.toLowerCase()] || 0)}</span>
            </button>
          ))}
        </div>
        <div className="flm-filter-pill">
          <HiOutlineFunnel />
          <span>
            {filtered.length} of {leaves.length}
          </span>
        </div>
      </div>

      <div className="flm-table-wrap">
        {filtered.length === 0 ? (
          <div className="flm-empty">
            <HiOutlineDocumentText />
            <h4>No leaves found</h4>
            <p>
              {search || filterStatus !== "All"
                ? "No leaves match your search or filter."
                : "No leave applications from this department yet."}
            </p>
          </div>
        ) : (
          <table className="flm-table">
            <thead>
              <tr>
                <th>Faculty</th>
                <th>Leave Type</th>
                <th>Period</th>
                <th>Days</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((leave) => {
                const st = STATUS_CONFIG[leave.leaveStatus] || STATUS_CONFIG.Pending;
                const StIcon = st.icon;
                const isPending = leave.leaveStatus === "Pending";
                const start = leave.startDate ? new Date(leave.startDate).toLocaleDateString() : "—";
                const end = leave.endDate ? new Date(leave.endDate).toLocaleDateString() : "—";
                const isSameDay = leave.startDate === leave.endDate;
                const days = leave.noOfDays || calcNoOfDays(leave.startDate, leave.endDate);
                return (
                  <tr key={leave.documentId || leave.id}>
                    <td className="flm-td-faculty">
                      <HiOutlineUser />
                      {leave.faculty?.Name || "—"}
                    </td>
                    <td>{leave.LeaveType || "—"}</td>
                    <td className="flm-td-period">
                      {isSameDay ? start : `${start} — ${end}`}
                    </td>
                    <td className="flm-td-days">{days}</td>
                    <td>
                      <span className={`flm-status-badge ${st.className}`}>
                        <StIcon />
                        {leave.leaveStatus}
                      </span>
                    </td>
                    <td>
                      {leave.paymentStatus ? (
                        <span className={`flm-payment-badge ${leave.paymentStatus === "Paid" ? "flm-payment-paid" : "flm-payment-unpaid"}`}>
                          {leave.paymentStatus}
                        </span>
                      ) : "—"}
                    </td>
                    <td>
                      <div className="flm-table-actions">
                        <button type="button" className="flm-action-btn flm-action-view" onClick={() => setViewTarget(leave)}>
                          View
                        </button>
                        {isPending && canApproveOrReject && (
                          <>
                            <button type="button" className="flm-action-btn flm-action-approve" onClick={() => openApproveModal(leave)}>
                              <HiOutlineCheckCircle />
                              Approve
                            </button>
                            <button type="button" className="flm-action-btn flm-action-reject" onClick={() => openRejectModal(leave)}>
                              <HiOutlineXCircle />
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {approveModal && approveTarget && (
        <div className="flm-modal-overlay" onClick={closeApproveModal}>
          <div className="flm-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="flm-modal-close" onClick={closeApproveModal}>
              <HiOutlineXMark />
            </button>
            <div className="flm-modal-header flm-modal-header-approve">
              <h3>Approve Leave</h3>
            </div>
            <div className="flm-modal-body">
              <div className="flm-approve-info-grid">
                <div className="flm-approve-info-item">
                  <span className="flm-approve-label">Faculty</span>
                  <span className="flm-approve-value">{approveTarget.faculty?.Name || "—"}</span>
                </div>
                <div className="flm-approve-info-item">
                  <span className="flm-approve-label">Leave Type</span>
                  <span className="flm-approve-value">{approveTarget.LeaveType || "—"}</span>
                </div>
                <div className="flm-approve-info-item">
                  <span className="flm-approve-label">Start Date</span>
                  <span className="flm-approve-value">
                    {approveTarget.startDate ? new Date(approveTarget.startDate).toLocaleDateString() : "—"}
                  </span>
                </div>
                <div className="flm-approve-info-item">
                  <span className="flm-approve-label">End Date</span>
                  <span className="flm-approve-value">
                    {approveTarget.endDate ? new Date(approveTarget.endDate).toLocaleDateString() : "—"}
                  </span>
                </div>
                <div className="flm-approve-info-item flm-approve-days">
                  <span className="flm-approve-label">Total Days</span>
                  <span className="flm-approve-value flm-approve-days-num">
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
                  <div className={`flm-approve-payment-info ${isPaid ? "flm-approve-paid" : "flm-approve-unpaid"}`}>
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
            <div className="flm-modal-footer">
              <button type="button" className="flm-btn flm-btn-secondary" onClick={closeApproveModal}>
                Cancel
              </button>
              <button
                type="button"
                className="flm-btn flm-btn-success"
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
        <div className="flm-modal-overlay" onClick={closeRejectModal}>
          <div className="flm-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="flm-modal-close" onClick={closeRejectModal}>
              <HiOutlineXMark />
            </button>
            <div className="flm-modal-header">
              <h3>Reject Leave</h3>
            </div>
            <div className="flm-modal-body">
              <p className="flm-modal-info">
                Rejecting leave for <strong>{rejectTarget?.faculty?.Name || "faculty"}</strong> —{" "}
                {rejectTarget?.LeaveType || "—"}
              </p>
              <div className="flm-field">
                <label>Remarks (optional)</label>
                <textarea
                  rows={4}
                  placeholder="Reason for rejection (optional)"
                  value={rejectRemarks}
                  onChange={(e) => setRejectRemarks(e.target.value)}
                />
              </div>
            </div>
            <div className="flm-modal-footer">
              <button type="button" className="flm-btn flm-btn-secondary" onClick={closeRejectModal}>
                Cancel
              </button>
              <button
                type="button"
                className="flm-btn flm-btn-danger"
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
        <div className="flm-drawer-overlay" onClick={() => setViewTarget(null)}>
          <div className="flm-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="flm-drawer-header">
              <h3>Leave Details</h3>
              <button type="button" className="flm-drawer-close" onClick={() => setViewTarget(null)}>
                <HiOutlineXMark />
              </button>
            </div>
            <div className="flm-drawer-body">
              <div className="flm-drawer-row">
                <div className="flm-drawer-field">
                  <label>Faculty</label>
                  <p>{viewTarget.faculty?.Name || "—"}</p>
                </div>
                <div className="flm-drawer-field">
                  <label>Leave Type</label>
                  <p>{viewTarget.LeaveType || "—"}</p>
                </div>
              </div>
              <div className="flm-drawer-row">
                <div className="flm-drawer-field">
                  <label>Status</label>
                  <p>{viewTarget.leaveStatus || "—"}</p>
                </div>
                <div className="flm-drawer-field">
                  <label>Payment</label>
                  <p>{viewTarget.paymentStatus || "—"}</p>
                </div>
              </div>
              <div className="flm-drawer-row">
                <div className="flm-drawer-field">
                  <label>Start Date</label>
                  <p>{viewTarget.startDate ? new Date(viewTarget.startDate).toLocaleDateString() : "—"}</p>
                </div>
                <div className="flm-drawer-field">
                  <label>End Date</label>
                  <p>{viewTarget.endDate ? new Date(viewTarget.endDate).toLocaleDateString() : "—"}</p>
                </div>
              </div>
              <div className="flm-drawer-field">
                <label>Days</label>
                <p className="flm-drawer-days">{viewTarget.noOfDays || calcNoOfDays(viewTarget.startDate, viewTarget.endDate)}</p>
              </div>
              <div className="flm-drawer-field">
                <label>Reason</label>
                <p>{extractBlocksText(viewTarget.LeaveReason) || "—"}</p>
              </div>
              {extractBlocksText(viewTarget.remarks) && (
                <div className="flm-drawer-field">
                  <label>Remarks</label>
                  <p>{extractBlocksText(viewTarget.remarks)}</p>
                </div>
              )}
            </div>
            <div className="flm-drawer-footer">
              <button type="button" className="flm-btn flm-btn-secondary" onClick={() => setViewTarget(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


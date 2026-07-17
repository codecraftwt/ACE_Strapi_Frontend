import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlinePlus,
  HiOutlineXMark,
  HiOutlineMagnifyingGlass,
  HiOutlineFunnel,
  HiOutlineCalendarDays,
  HiOutlineDocumentText,
  HiOutlineClipboardDocumentList,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineXCircle,
  HiOutlinePaperAirplane,
  HiOutlinePencilSquare,
  HiOutlineCurrencyDollar,
} from "react-icons/hi2";
import config from "../../../config";
import usePermissions from "../../../hooks/usePermissions";
import "./FacultyLeave.css";

const LEAVE_TYPES = ["Casual Leave", "Sick Leave", "Earned Leave", "On Duty"];

const calcNoOfDays = (start, end) => {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  return Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
};

const STATUS_CONFIG = {
  Pending: { icon: HiOutlineClock, className: "fl-status-pending" },
  Approved: { icon: HiOutlineCheckCircle, className: "fl-status-approved" },
  Rejected: { icon: HiOutlineXCircle, className: "fl-status-rejected" },
};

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

const todayStr = () => new Date().toISOString().split("T")[0];

export default function FacultyLeave({ faculty }) {
  const [leaves, setLeaves] = useState([]);
  const [leaveBalance, setLeaveBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);

  const [leaveDuration, setLeaveDuration] = useState("single");
  const [form, setForm] = useState({
    LeaveType: "",
    LeaveReason: "",
    leaveDate: "",
    startDate: "",
    endDate: "",
  });

  const { canCreate, canUpdate } = usePermissions();

  const facultyDocId = faculty?.documentId;
  const facultyName = faculty?.Name || "";

  const allInactive = !canCreate("api::faculty-leave") && !canUpdate("api::faculty-leave");

  useEffect(() => {
    if (facultyDocId) {
      fetchLeaves();
      fetchLeaveBalance();
    }
  }, [facultyDocId]);

  const fetchLeaveBalance = async () => {
    const jwt = localStorage.getItem("jwt");
    if (!jwt || !facultyDocId) return;
    try {
      const token = jwt;
      const res = await axios.get(
        `${config.BASE_URL}/api/leave-balances?populate=*&filters[faculty][documentId][$eq]=${facultyDocId}&filters[year][$eq]=${new Date().getFullYear()}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLeaveBalance(res?.data?.data?.[0] || null);
    } catch (err) {
      console.error("Fetch leave balance error:", err);
    }
  };

  const fetchLeaves = async () => {
    const jwt = localStorage.getItem("jwt");
    if (!jwt || !facultyDocId) {
      setLoading(false);
      return;
    }
    try {
      const token = jwt;
      const res = await axios.get(
        `${config.BASE_URL}/api/faculty-leaves?populate=*&filters[faculty][documentId][$eq]=${facultyDocId}&sort[0]=appliedOn:desc`,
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

  const openCreate = async () => {
    if (!canCreate("api::faculty-leave")) {
      toast.error("You do not have permission to apply for leaves.");
      return;
    }
    setEditItem(null);
    setLeaveDuration("single");
    setForm({
      LeaveType: "",
      LeaveReason: "",
      leaveDate: todayStr(),
      startDate: "",
      endDate: "",
    });
    await fetchLeaveBalance();
    setShowModal(true);
  };

  const openEdit = (leave) => {
    if (!canUpdate("api::faculty-leave")) {
      toast.error("You do not have permission to edit leaves.");
      return;
    }
    setEditItem(leave);
    const isSameDay = leave.startDate === leave.endDate;
    setLeaveDuration(isSameDay ? "single" : "multiple");
    setForm({
      LeaveType: leave.LeaveType || "",
      LeaveReason: extractBlocksText(leave.LeaveReason),
      leaveDate: isSameDay ? (leave.startDate || "").split("T")[0] : "",
      startDate: !isSameDay ? (leave.startDate || "").split("T")[0] : "",
      endDate: !isSameDay ? (leave.endDate || "").split("T")[0] : "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleDurationChange = (val) => {
    setLeaveDuration(val);
    if (val === "single") {
      setForm((p) => ({ ...p, startDate: "", endDate: "" }));
    } else {
      setForm((p) => ({ ...p, leaveDate: "" }));
    }
  };

  const handleSave = async () => {
    if (!form.LeaveType) {
      toast.error("Please select a leave type.");
      return;
    }
    if (!form.LeaveReason.trim()) {
      toast.error("Please enter a reason for leave.");
      return;
    }

    if (leaveDuration === "single") {
      if (!form.leaveDate) {
        toast.error("Please select the leave date.");
        return;
      }
    } else {
      if (!form.startDate) {
        toast.error("Please select start date.");
        return;
      }
      if (!form.endDate) {
        toast.error("Please select end date.");
        return;
      }
      if (form.startDate > form.endDate) {
        toast.error("End date must be after start date.");
        return;
      }
    }

    const token = localStorage.getItem("jwt");
    if (!token) {
      toast.error("Session expired. Please login again.");
      return;
    }

    setSaving(true);
    try {
      const isSingle = leaveDuration === "single";
      const startDate = isSingle ? form.leaveDate : form.startDate;
      const endDate = isSingle ? form.leaveDate : form.endDate;
      const noOfDays = calcNoOfDays(startDate, endDate);

      const payload = {
        data: {
          LeaveType: form.LeaveType,
          LeaveReason: toBlocks(form.LeaveReason),
          startDate,
          endDate,
          noOfDays,
          leaveStatus: "Pending",
          appliedOn: todayStr(),
          faculty: {
            connect: [facultyDocId],
          },
        },
      };

      if (editItem) {
        const docId = editItem.documentId || editItem.id;
        await axios.put(`${config.BASE_URL}/api/faculty-leaves/${docId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Leave updated successfully.");
      } else {
        await axios.post(`${config.BASE_URL}/api/faculty-leaves`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Leave application submitted.");
      }
      closeModal();
      fetchLeaves();
    } catch (err) {
      const status = err.response?.status;
      if (status === 403) {
        toast.error("You do not have permission. Contact admin.");
      } else {
        toast.error("Failed to submit leave. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    if (!search) return leaves;
    const q = search.toLowerCase();
    return leaves.filter(
      (l) =>
        (l.LeaveType || "").toLowerCase().includes(q) ||
        (l.leaveStatus || "").toLowerCase().includes(q)
    );
  }, [leaves, search]);

  const summary = useMemo(() => {
    const total = leaves.length;
    const pending = leaves.filter((l) => l.leaveStatus === "Pending").length;
    const approved = leaves.filter((l) => l.leaveStatus === "Approved").length;
    const rejected = leaves.filter((l) => l.leaveStatus === "Rejected").length;
    return { total, pending, approved, rejected };
  }, [leaves]);

  const estimatedPayment = useMemo(() => {
    if (!leaveBalance) return "Paid";
    return leaveBalance.paidLeavesRemaining > 0 ? "Paid" : "Unpaid";
  }, [leaveBalance]);

  if (loading) {
    return (
      <div className="fl-page">
        <div className="fl-loader">
          <div className="fl-spinner" />
          <p>Loading leaves...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fl-page">
      <div className="fl-header">
        <div>
          <span className="fl-kicker">Faculty Panel</span>
          <h2>My Leaves</h2>
          <p className="fl-subtitle">View and apply for leave applications.</p>
        </div>
        {canCreate("api::faculty-leave") && (
          <button type="button" className="fl-btn fl-btn-primary" onClick={openCreate}>
            <HiOutlinePlus />
            Apply Leave
          </button>
        )}
      </div>

      <div className="fl-summary">
        <div className="fl-summary-card">
          <HiOutlineClipboardDocumentList />
          <div>
            <span>Total</span>
            <strong>{summary.total}</strong>
          </div>
        </div>
        <div className="fl-summary-card fl-summary-pending">
          <HiOutlineClock />
          <div>
            <span>Pending</span>
            <strong>{summary.pending}</strong>
          </div>
        </div>
        <div className="fl-summary-card fl-summary-approved">
          <HiOutlineCheckCircle />
          <div>
            <span>Approved</span>
            <strong>{summary.approved}</strong>
          </div>
        </div>
        <div className="fl-summary-card fl-summary-rejected">
          <HiOutlineXCircle />
          <div>
            <span>Rejected</span>
            <strong>{summary.rejected}</strong>
          </div>
        </div>
      </div>

      {leaveBalance && (
        <div className="fl-balance-bar">
          <div className="fl-balance-item">
            <HiOutlineCurrencyDollar />
            <span>Paid Leaves Remaining</span>
            <strong>{leaveBalance.paidLeavesRemaining}</strong>
          </div>
          <div className="fl-balance-item fl-balance-unpaid">
            <span>Unpaid Leaves Taken</span>
            <strong>{leaveBalance.unpaidLeavesTaken}</strong>
          </div>
        </div>
      )}

      <div className="fl-toolbar">
        <div className="fl-search">
          <HiOutlineMagnifyingGlass />
          <input
            type="text"
            placeholder="Search by type or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="fl-filter-pill">
          <HiOutlineFunnel />
          <span>
            {filtered.length} of {leaves.length}
          </span>
        </div>
      </div>

      <div className="fl-leaves">
        {filtered.length === 0 ? (
          <div className="fl-empty">
            <HiOutlineDocumentText />
            <h4>No leaves found</h4>
            <p>
              {search
                ? "No leaves match your search."
                : "No leave applications yet."}
            </p>
          </div>
        ) : (
          filtered.map((leave) => (
            <FacultyLeaveCard
              key={leave.documentId || leave.id}
              leave={leave}
              onView={setViewTarget}
              onEdit={canUpdate("api::faculty-leave") ? openEdit : null}
            />
          ))
        )}
      </div>

      {showModal && (
        <div className="fl-modal-overlay" onClick={closeModal}>
          <div className="fl-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="fl-modal-close" onClick={closeModal}>
              <HiOutlineXMark />
            </button>
            <div className="fl-modal-header">
              <h3>{editItem ? "Edit Leave" : "Apply for Leave"}</h3>
            </div>
            <div className="fl-modal-body">
              <div className="fl-field">
                <label>Faculty Name</label>
                <input type="text" value={facultyName} disabled />
              </div>

              <div className="fl-field">
                <label>Leave Type</label>
                <select
                  value={form.LeaveType}
                  onChange={(e) => setForm({ ...form, LeaveType: e.target.value })}
                >
                  <option value="">Select leave type</option>
                  {LEAVE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="fl-field">
                <label>Leave Reason</label>
                <textarea
                  rows={3}
                  placeholder="Enter reason for leave"
                  value={form.LeaveReason}
                  onChange={(e) => setForm({ ...form, LeaveReason: e.target.value })}
                />
              </div>

              <div className="fl-field">
                <label>Leave Duration</label>
                <div className="fl-duration-toggle">
                  <button
                    type="button"
                    className={leaveDuration === "single" ? "is-active" : ""}
                    onClick={() => handleDurationChange("single")}
                  >
                    Single Day
        </button>
                  <button
                    type="button"
                    className={leaveDuration === "multiple" ? "is-active" : ""}
                    onClick={() => handleDurationChange("multiple")}
                  >
                    Multiple Days
            </button>
                </div>
              </div>

              {leaveDuration === "single" ? (
                <div className="fl-field">
                  <label>Leave Date</label>
                  <input
                    type="date"
                    value={form.leaveDate}
                    onChange={(e) => setForm({ ...form, leaveDate: e.target.value })}
                  />
                </div>
              ) : (
                <div className="fl-row">
                  <div className="fl-field">
                    <label>Start Date</label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) =>
                        setForm({ ...form, startDate: e.target.value })
                      }
                    />
                  </div>
                  <div className="fl-field">
                    <label>End Date</label>
                    <input
                      type="date"
                      value={form.endDate}
                      min={form.startDate || undefined}
                      onChange={(e) =>
                        setForm({ ...form, endDate: e.target.value })
                      }
                    />
                  </div>
                </div>
              )}

              <div className="fl-row">
                <div className="fl-field">
                  <label>Status</label>
                  <input type="text" value="Pending" disabled />
                </div>
                <div className="fl-field">
                  <label>Applied On</label>
                  <input type="date" value={todayStr()} disabled />
      </div>
              </div>

              <div className="fl-row">
                <div className="fl-field">
                  <label>Estimated Payment</label>
                  <input
                    type="text"
                    value={estimatedPayment}
                    disabled
                    className={estimatedPayment === "Paid" ? "fl-payment-paid" : "fl-payment-unpaid"}
                  />
                </div>
                <div className="fl-field">
                  <label>Department</label>
                  <input
                    type="text"
                    value={faculty?.department?.deptName || "—"}
                    disabled
                  />
                </div>
              </div>
            </div>
            <div className="fl-modal-footer">
              <button type="button" className="fl-btn fl-btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button
                type="button"
                className="fl-btn fl-btn-primary"
                onClick={handleSave}
                disabled={saving}
              >
                <HiOutlinePaperAirplane />
                {saving ? "Submitting..." : editItem ? "Update" : "Submit Leave"}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewTarget && (
        <div className="fl-modal-overlay" onClick={() => setViewTarget(null)}>
          <div className="fl-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="fl-modal-close" onClick={() => setViewTarget(null)}>
              <HiOutlineXMark />
            </button>
            <div className="fl-modal-header">
              <h3>Leave Details</h3>
            </div>
            <div className="fl-modal-body">
              <div className="fl-row">
                <div className="fl-field">
                  <label>Leave Type</label>
                  <p className="fl-value-text">{viewTarget.LeaveType || "—"}</p>
                </div>
                <div className="fl-field">
                  <label>Status</label>
                  <p className="fl-value-text">{viewTarget.leaveStatus || "—"}</p>
                </div>
              </div>
              <div className="fl-row">
                <div className="fl-field">
                  <label>Start Date</label>
                  <p className="fl-value-text">{viewTarget.startDate ? new Date(viewTarget.startDate).toLocaleDateString() : "—"}</p>
                </div>
                <div className="fl-field">
                  <label>End Date</label>
                  <p className="fl-value-text">{viewTarget.endDate ? new Date(viewTarget.endDate).toLocaleDateString() : "—"}</p>
          </div>
              </div>
              <div className="fl-row">
                <div className="fl-field">
                  <label>Days</label>
                  <p className="fl-value-text fl-lg-text">{viewTarget.noOfDays || calcNoOfDays(viewTarget.startDate, viewTarget.endDate)}</p>
                </div>
                <div className="fl-field">
                  <label>Payment</label>
                  <p className="fl-value-text">{viewTarget.paymentStatus || "—"}</p>
                </div>
              </div>
              <div className="fl-field">
                <label>Reason</label>
                <p className="fl-value-text fl-wrap">{(extractBlocksText(viewTarget.LeaveReason) || "—")}</p>
              </div>
              {extractBlocksText(viewTarget.remarks) && (
                <div className="fl-field">
                  <label>HOD Remarks</label>
                  <p className="fl-value-text fl-wrap">{extractBlocksText(viewTarget.remarks)}</p>
  </div>
              )}
            </div>
            <div className="fl-modal-footer">
              <button type="button" className="fl-btn fl-btn-secondary" onClick={() => setViewTarget(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FacultyLeaveCard({ leave, onView, onEdit }) {
  const [remarkExpanded, setRemarkExpanded] = useState(false);

  const st = STATUS_CONFIG[leave.leaveStatus] || STATUS_CONFIG.Pending;
  const StIcon = st.icon;
  const reasonText = extractBlocksText(leave.LeaveReason);
  const remarksText = extractBlocksText(leave.remarks);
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
  const remarksLong = remarksText.length > 100;

  return (
    <div className="fl-leave-card">
      <div className="fl-leave-top">
        <div className="fl-badge-group">
          <span className="fl-leave-type-badge">{leave.LeaveType || "—"}</span>
          {leave.paymentStatus && (
            <span className={`fl-payment-badge ${leave.paymentStatus === "Paid" ? "fl-payment-paid" : "fl-payment-unpaid"}`}>
              {leave.paymentStatus}
            </span>
          )}
        </div>
        <span className={`fl-status-badge ${st.className}`}>
          <StIcon />
          {leave.leaveStatus}
        </span>
      </div>

      <div className="fl-leave-dates">
        <span>
          <HiOutlineCalendarDays />
          {isSameDay ? start : `${start} — ${end}`}
        </span>
        <span className="fl-applied-label">
          Applied: {applied}
        </span>
        {leave.noOfDays != null && (
          <span className="fl-days-label">
            {leave.noOfDays} day{leave.noOfDays !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {reasonText && (
        <p className="fl-leave-reason">{reasonText}</p>
      )}

      {remarksText && (
        <div className="fl-leave-remarks">
          <strong>HOD Remarks:</strong>{" "}
          {remarksLong && !remarkExpanded
            ? `${remarksText.slice(0, 100)}...`
            : remarksText}
          {remarksLong && (
            <button
              type="button"
              className="fl-remark-toggle"
              onClick={() => setRemarkExpanded(!remarkExpanded)}
            >
              {remarkExpanded ? "Show less" : "View more"}
            </button>
          )}
        </div>
      )}

      <div className="fl-leave-actions">
        <button type="button" className="fl-action-btn fl-action-view" onClick={() => onView(leave)}>
          View Details
        </button>
        {leave.leaveStatus === "Pending" && onEdit && (
          <button type="button" className="fl-action-btn fl-action-edit" onClick={() => onEdit(leave)}>
            <HiOutlinePencilSquare />
            Edit
          </button>
        )}
      </div>
    </div>
  );
}

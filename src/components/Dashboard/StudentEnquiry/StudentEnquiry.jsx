import { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlineFunnel,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineEye,
  HiOutlinePaperAirplane,
  HiOutlineCheckBadge,
  HiOutlineArrowPath,
  HiOutlineXMark,
  HiOutlineMagnifyingGlass,
  HiOutlineClipboardDocumentList,
  HiOutlineBuildingLibrary,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineArrowDownTray,
} from "react-icons/hi2";
import config from "../../../config";
import usePermissions from "../../../hooks/usePermissions";
import "./StudentEnquiry.css";

/* ─── Reusable Components ─── */

function SummaryCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="se-summary-card">
      <div className={`se-summary-icon ${color || "navy"}`}>
        <Icon />
      </div>
      <div className="se-summary-body">
        <span className="se-summary-label">{label}</span>
        <strong className="se-summary-value">{value}</strong>
        {sub && <span className="se-summary-sub">{sub}</span>}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Completed: { bg: "#ECFDF5", text: "#065F46", dot: "#059669", icon: HiOutlineCheckCircle },
    Pending: { bg: "#FFF7ED", text: "#9A3412", dot: "#EA580C", icon: HiOutlineClock },
    Rejected: { bg: "#FEF2F2", text: "#991B1B", dot: "#DC2626", icon: HiOutlineExclamationTriangle },
  };
  const s = styles[status] || styles.Pending;
  const Icon = s.icon;
  return (
    <span className="se-status-badge" style={{ background: s.bg, color: s.text }}>
      <Icon style={{ color: s.dot }} />
      {status}
    </span>
  );
}

function CourseBadge({ name }) {
  const colors = [
    { bg: "#EFF6FF", text: "#1E40AF", border: "#BFDBFE" },
    { bg: "#FFF7ED", text: "#9A3412", border: "#FED7AA" },
    { bg: "#F0FDF4", text: "#166534", border: "#BBF7D0" },
    { bg: "#F5F3FF", text: "#5B21B6", border: "#DDD6FE" },
  ];
  const idx = (name || "").length % colors.length;
  const c = colors[idx];
  return (
    <span className="se-course-badge" style={{ background: c.bg, color: c.text, borderColor: c.border }}>
      {name || "—"}
    </span>
  );
}

function Skeleton({ width, height, rounded }) {
  return (
    <div
      className="se-skeleton"
      style={{ width: width || "100%", height: height || "16px", borderRadius: rounded || "6px" }}
    />
  );
}

function LoadingSkeleton() {
  return (
    <div className="se-page">
      <div className="se-summary-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="se-summary-card" style={{ padding: "20px" }}>
            <Skeleton width="40px" height="40px" rounded="12px" />
            <div style={{ flex: 1 }}>
              <Skeleton width="80px" />
              <Skeleton width="120px" height="24px" style={{ marginTop: 6 }} />
              <Skeleton width="60px" height="12px" style={{ marginTop: 4 }} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 20 }}>
        <Skeleton width="100%" height="48px" />
      </div>
      <div style={{ marginTop: 12 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ display: "flex", gap: 12, padding: "14px 16px", borderBottom: "1px solid #F1F5F9" }}>
            <Skeleton width="36px" height="36px" rounded="50%" />
            <div style={{ flex: 1 }}>
              <Skeleton width="160px" />
              <Skeleton width="100px" height="12px" style={{ marginTop: 4 }} />
            </div>
            <Skeleton width="180px" />
            <Skeleton width="80px" />
            <Skeleton width="80px" />
            <Skeleton width="100px" />
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ hasSearch, onReset }) {
  return (
    <div className="se-empty">
      <div className="se-empty-icon">
        <HiOutlineClipboardDocumentList />
      </div>
      <h4 className="se-empty-title">No enquiries found</h4>
      <p className="se-empty-desc">
        {hasSearch
          ? "No student matches your current search or filters."
          : "No students have submitted enquiries for your department yet."}
      </p>
      {hasSearch && (
        <button type="button" className="se-btn se-btn-ghost" onClick={onReset}>
          <HiOutlineArrowPath />
          Reset Filters
        </button>
      )}
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="se-empty">
      <div className="se-empty-icon se-error-icon">
        <HiOutlineExclamationTriangle />
      </div>
      <h4 className="se-empty-title">Something went wrong</h4>
      <p className="se-empty-desc">{message || "Failed to load enquiries. Please try again."}</p>
      <button type="button" className="se-btn se-btn-primary" onClick={onRetry}>
        <HiOutlineArrowPath />
        Retry
      </button>
    </div>
  );
}

function Pagination({ page, totalPages, total, pageSize, onPageChange, onPageSizeChange }) {
  return (
    <div className="se-pagination">
      <div className="se-pagination-info">
        <span className="se-pagination-text">
          Showing <strong>{(page - 1) * pageSize + 1}</strong>–<strong>{Math.min(page * pageSize, total)}</strong> of <strong>{total}</strong>
        </span>
        <select
          className="se-pagination-size"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          aria-label="Page size"
        >
          {[10, 20, 50, 100].map((s) => (
            <option key={s} value={s}>{s} / page</option>
          ))}
        </select>
      </div>
      <div className="se-pagination-controls">
        <button
          type="button"
          className="se-btn se-btn-page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const start = Math.max(1, Math.min(page - 2, totalPages - 4));
          const p = start + i;
          if (p > totalPages) return null;
          return (
            <button
              key={p}
              type="button"
              className={`se-btn se-btn-page ${p === page ? "is-active" : ""}`}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          );
        })}
        <button
          type="button"
          className="se-btn se-btn-page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */

export default function StudentEnquiry({ faculty }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selected, setSelected] = useState(null);
  const [sendTarget, setSendTarget] = useState(null);
  const [sendSubject, setSendSubject] = useState("");
  const [sendMessage, setSendMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sentEmails, setSentEmails] = useState([]);

  const { canCreate } = usePermissions();
  const canSendEmail = canCreate("api::send-email") && canCreate("api::student");
  const deptDocId = faculty?.department?.documentId;

  const fetchData = useCallback(async () => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [studentsRes, emailsRes] = await Promise.all([
        axios.get(
          `${config.BASE_URL}/api/students?populate=*&filters[department][documentId][$eq]=${deptDocId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        ),
        axios.get(
          `${config.BASE_URL}/api/send-emails?populate[students]=true&populate[department]=true&populate[course]=true&filters[department][documentId][$eq]=${deptDocId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        ),
      ]);
      setStudents(studentsRes?.data?.data || []);
      setSentEmails(emailsRes?.data?.data || []);
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error("Permission denied. Contact admin.");
      } else {
        setError("Failed to load enquiries.");
      }
    } finally {
      setLoading(false);
    }
  }, [deptDocId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getExistingEmail = useCallback(
    (student) => {
      if (!student) return null;
      const studentDocId = student.documentId || student.id;
      if (!studentDocId) return null;
      return sentEmails.find((e) =>
        (e.students || []).some((s) => (s.documentId || s.id) === studentDocId)
      ) || null;
    },
    [sentEmails]
  );

  const getStudentStatus = useCallback(
    (student) => (getExistingEmail(student) ? "Completed" : "Pending"),
    [getExistingEmail]
  );

  const uniqueCourses = useMemo(() => {
    const names = students.map((s) => s.course?.courseName).filter(Boolean);
    return [...new Set(names)];
  }, [students]);

  const stats = useMemo(() => {
    const total = students.length;
    const completed = students.filter((s) => getStudentStatus(s) === "Completed").length;
    const pending = total - completed;
    return { total, pending, completed, dept: faculty?.department?.deptName || "—" };
  }, [students, getStudentStatus, faculty]);

  const filtered = useMemo(() => {
    let list = students;

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          (s.Name || "").toLowerCase().includes(q) ||
          (s.Email || "").toLowerCase().includes(q) ||
          (s.Phone || "").includes(q) ||
          (s.Address || "").toLowerCase().includes(q) ||
          (s.course?.courseName || "").toLowerCase().includes(q)
      );
    }

    if (courseFilter) {
      list = list.filter((s) => s.course?.courseName === courseFilter);
    }

    if (statusFilter !== "all") {
      list = list.filter((s) => getStudentStatus(s) === statusFilter);
    }

    return list;
  }, [students, search, courseFilter, statusFilter, getStudentStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const resetFilters = () => {
    setSearch("");
    setCourseFilter("");
    setStatusFilter("all");
    setPage(1);
  };

  const hasActiveFilters = search || courseFilter || statusFilter !== "all";

  const openSend = (student) => {
    const existing = getExistingEmail(student);
    setSendTarget(student);
    if (existing) {
      setSendSubject(existing.subject || "");
      setSendMessage(existing.msg || "");
    } else {
      setSendSubject("");
      setSendMessage("");
    }
  };

  const handleSend = async () => {
    if (!sendSubject.trim() || !sendMessage.trim()) {
      toast.error("Subject and message are required.");
      return;
    }
    setSending(true);
    const token = localStorage.getItem("jwt");
    if (!token) {
      toast.error("Session expired. Please login again.");
      setSending(false);
      return;
    }

    const studentDocId = sendTarget.documentId || sendTarget.id;
    const courseDocId = sendTarget.course?.documentId || sendTarget.course?.id;
    const existing = getExistingEmail(sendTarget);
    const emailDocId = existing?.documentId || existing?.id;

    try {
      const emailPayload = {
        data: {
          Title: `Response to ${sendTarget.Name || "Student"}`,
          subject: sendSubject,
          msg: sendMessage,
          department: { connect: [deptDocId] },
          course: courseDocId ? { connect: [courseDocId] } : undefined,
          students: { connect: [studentDocId] },
        },
      };

      if (existing && emailDocId) {
        await axios.put(
          `${config.BASE_URL}/api/send-emails/${emailDocId}`,
          emailPayload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(
          `${config.BASE_URL}/api/send-emails`,
          emailPayload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      await axios.post(
        `${config.BASE_URL}/api/send-email/student`,
        { studentId: studentDocId, subject: sendSubject, message: sendMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Email sent successfully.");
      setSendTarget(null);
      fetchData();
    } catch (err) {
      const status = err.response?.status;
      if (status === 403) {
        toast.error("You do not have the permission to send the mail. Contact the admin.");
      } else {
        toast.error("Failed to send email. Please try again.");
      }
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingSkeleton />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  return (
    <div className="se-page">
      <SummaryCards stats={stats} />

      <SearchToolbar
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        courseFilter={courseFilter}
        onCourseFilterChange={(v) => { setCourseFilter(v); setPage(1); }}
        statusFilter={statusFilter}
        onStatusFilterChange={(v) => { setStatusFilter(v); setPage(1); }}
        uniqueCourses={uniqueCourses}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
        total={filtered.length}
      />

      {filtered.length === 0 ? (
        <EmptyState hasSearch={hasActiveFilters} onReset={resetFilters} />
      ) : (
        <>
          <div className="se-table-wrap">
            <table className="se-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Contact</th>
                  <th>Course</th>
                  <th>Status</th>
                  <th className="se-col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((student, idx) => {
                  const status = getStudentStatus(student);
                  const hasSent = status === "Completed";
                  return (
                    <tr key={student.documentId || student.id}>
                      <td>
                        <div className="se-cell-student">
                          <div className="se-avatar">
                            {student.Name?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <div className="se-student-info">
                            <span className="se-student-name">{student.Name || "—"}</span>
                            <span className="se-student-id">
                              ENQ-{(students.indexOf(student) + 1).toString().padStart(3, "0")}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="se-cell-contact">
                          {student.Email && (
                            <span><HiOutlineEnvelope />{student.Email}</span>
                          )}
                          {student.Phone && (
                            <span><HiOutlinePhone />{student.Phone}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <CourseBadge name={student.course?.courseName} />
                      </td>
                      <td>
                        <StatusBadge status={status} />
                      </td>
                      <td>
                        <div className="se-cell-actions">
                          <button
                            type="button"
                            className="se-btn se-btn-icon se-btn-view"
                            onClick={() => setSelected(student)}
                            title="View enquiry"
                          >
                            <HiOutlineEye />
                          </button>
                          {canSendEmail && (
                            <button
                              type="button"
                              className={`se-btn se-btn-icon ${hasSent ? "se-btn-sent" : "se-btn-send"}`}
                              onClick={() => openSend(student)}
                              title={hasSent ? "Previously sent. Click to resend." : "Send response"}
                            >
                              {hasSent ? <HiOutlineCheckBadge /> : <HiOutlinePaperAirplane />}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            total={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
          />
        </>
      )}

      <ViewModal selected={selected} onClose={() => setSelected(null)} />
      <SendModal
        sendTarget={sendTarget}
        sendSubject={sendSubject}
        sendMessage={sendMessage}
        sending={sending}
        onSubjectChange={setSendSubject}
        onMessageChange={setSendMessage}
        onSend={handleSend}
        onClose={() => setSendTarget(null)}
        isResend={!!(sendTarget && getExistingEmail(sendTarget))}
      />
    </div>
  );
}

/* ─── Sub-components ─── */

function SummaryCards({ stats }) {
  return (
    <div className="se-summary-grid">
      <SummaryCard
        icon={HiOutlineClipboardDocumentList}
        label="Total Enquiries"
        value={stats.total}
        sub="All submitted enquiries"
        color="navy"
      />
      <SummaryCard
        icon={HiOutlineBuildingLibrary}
        label="Department"
        value={stats.dept}
        sub="Active"
        color="orange"
      />
      <SummaryCard
        icon={HiOutlineClock}
        label="Pending"
        value={stats.pending}
        sub="Awaiting response"
        color="amber"
      />
      <SummaryCard
        icon={HiOutlineCheckCircle}
        label="Completed"
        value={stats.completed}
        sub="Processed"
        color="green"
      />
    </div>
  );
}

function SearchToolbar({
  search, onSearchChange,
  courseFilter, onCourseFilterChange,
  statusFilter, onStatusFilterChange,
  uniqueCourses, hasActiveFilters, onReset, total,
}) {
  return (
    <div className="se-toolbar">
      <div className="se-toolbar-left">
        <div className="se-search">
          <HiOutlineMagnifyingGlass />
          <input
            type="text"
            placeholder="Search by name, email, phone, address or course..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>
      <div className="se-toolbar-right">
        <select
          className="se-select"
          value={courseFilter}
          onChange={(e) => onCourseFilterChange(e.target.value)}
          aria-label="Filter by course"
        >
          <option value="">All Courses</option>
          {uniqueCourses.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          className="se-select"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>
        {hasActiveFilters && (
          <button type="button" className="se-btn se-btn-ghost" onClick={onReset}>
            <HiOutlineArrowPath />
            Reset
          </button>
        )}
        <div className="se-toolbar-count">{total} result{total !== 1 ? "s" : ""}</div>
        <button type="button" className="se-btn se-btn-ghost" title="Export">
          <HiOutlineArrowDownTray />
        </button>
      </div>
    </div>
  );
}

function ViewModal({ selected, onClose }) {
  if (!selected) return null;
  return (
    <div className="se-modal-overlay" onClick={onClose}>
      <div className="se-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="se-modal-close" onClick={onClose}>
          <HiOutlineXMark />
        </button>

        <div className="se-modal-header">
          <div className="se-modal-avatar">
            {selected.Name?.charAt(0)?.toUpperCase() || "S"}
          </div>
          <div>
            <span className="se-modal-kicker">Student Enquiry</span>
            <h3>{selected.Name || "—"}</h3>
            <CourseBadge name={selected.course?.courseName} />
          </div>
        </div>

        <div className="se-modal-body">
          <div className="se-modal-grid">
            <div className="se-modal-info-card">
              <HiOutlineEnvelope />
              <span>Email</span>
              <strong>{selected.Email || "—"}</strong>
            </div>
            <div className="se-modal-info-card">
              <HiOutlinePhone />
              <span>Phone</span>
              <strong>{selected.Phone || "—"}</strong>
            </div>
            <div className="se-modal-info-card">
              <HiOutlineBuildingLibrary />
              <span>Course</span>
              <strong>{selected.course?.courseName || "—"}</strong>
            </div>
            <div className="se-modal-info-card">
              <HiOutlineClipboardDocumentList />
              <span>Duration</span>
              <strong>{selected.course?.duration || "—"}</strong>
            </div>
          </div>

          {selected.Address && (
            <div className="se-modal-block">
              <HiOutlineEnvelope />
              <div>
                <span>Address</span>
                <p>{selected.Address}</p>
              </div>
            </div>
          )}

          {selected.message && (
            <div className="se-modal-block">
              <HiOutlinePaperAirplane />
              <div>
                <span>Message</span>
                <p>{selected.message}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SendModal({
  sendTarget, sendSubject, sendMessage, sending,
  onSubjectChange, onMessageChange, onSend, onClose, isResend,
}) {
  if (!sendTarget) return null;
  return (
    <div className="se-modal-overlay" onClick={onClose}>
      <div className="se-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="se-modal-close" onClick={onClose}>
          <HiOutlineXMark />
        </button>

        <div className="se-modal-header">
          <div className="se-modal-avatar">
            {sendTarget.Name?.charAt(0)?.toUpperCase() || "S"}
          </div>
          <div>
            <span className="se-modal-kicker">{isResend ? "Resend Response" : "Send Response"}</span>
            <h3>{sendTarget.Name || "—"}</h3>
          </div>
        </div>

        <div className="se-modal-body">
          <div className="se-field">
            <label>Student Name</label>
            <input type="text" value={sendTarget.Name || "—"} disabled />
          </div>
          <div className="se-field">
            <label>Subject</label>
            <input
              type="text"
              placeholder="Enter email subject"
              value={sendSubject}
              onChange={(e) => onSubjectChange(e.target.value)}
            />
          </div>
          <div className="se-field">
            <label>Message</label>
            <textarea
              rows={5}
              placeholder="Write your response message..."
              value={sendMessage}
              onChange={(e) => onMessageChange(e.target.value)}
            />
          </div>
        </div>

        <div className="se-modal-footer">
          <button type="button" className="se-btn se-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="se-btn se-btn-primary"
            onClick={onSend}
            disabled={sending}
          >
            {sending ? (
              <>
                <span className="se-spinner" />
                Sending...
              </>
            ) : (
              <>
                <HiOutlinePaperAirplane />
                {isResend ? "Resend" : "Send"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

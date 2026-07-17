import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlineFunnel,
  HiOutlineUserGroup,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineMapPin,
  HiOutlineChatBubbleLeftRight,
  HiOutlineAcademicCap,
  HiOutlineCalendarDays,
  HiOutlineEye,
  HiOutlinePaperAirplane,
  HiOutlineCheckBadge,
  HiOutlineArrowPath,
  HiOutlineXMark,
  HiOutlineMagnifyingGlass,
  HiOutlineClipboardDocumentList,
  HiOutlineBuildingLibrary,
  HiOutlineSparkles,
} from "react-icons/hi2";
import config from "../../../config";
import usePermissions from "../../../hooks/usePermissions";
import "./StudentEnquiry.css";

export default function StudentEnquiry({ faculty }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [sendTarget, setSendTarget] = useState(null);
  const [sendSubject, setSendSubject] = useState("");
  const [sendMessage, setSendMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sentEmails, setSentEmails] = useState([]);

  const { canCreate, canUpdate } = usePermissions();
  const canSendEmail = canCreate("api::send-email") && canCreate("api::student");

  const deptDocId = faculty?.department?.documentId;

  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) {
      setLoading(false);
      return;
    }
    Promise.all([fetchStudents(token), fetchSentEmails(token)]);
  }, [faculty]);

  const fetchStudents = async (token) => {
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/students?populate=*&filters[department][documentId][$eq]=${deptDocId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStudents(res?.data?.data || []);
    } catch (err) {
      console.error("Fetch students error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSentEmails = async (token) => {
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/send-emails?populate[students]=true&populate[department]=true&populate[course]=true&filters[department][documentId][$eq]=${deptDocId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSentEmails(res?.data?.data || []);
    } catch (err) {
      console.error("Fetch sent emails error:", err);
    }
  };

  const getExistingEmail = (student) => {
    const studentDocId = student.documentId || student.id;
    return sentEmails.find((e) =>
      (e.students || []).some((s) => (s.documentId || s.id) === studentDocId)
    ) || null;
  };

  const filtered = useMemo(() => {
    if (!search) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        (s.Name || "").toLowerCase().includes(q) ||
        (s.Email || "").toLowerCase().includes(q) ||
        (s.Phone || "").includes(q) ||
        (s.Address || "").toLowerCase().includes(q) ||
        (s.course?.courseName || "").toLowerCase().includes(q)
    );
  }, [students, search]);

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
      fetchSentEmails(token);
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

  if (loading) {
    return (
      <div className="fd-students-page">
        <div className="fd-students-loader">
          <div className="fd-students-spinner" />
          <p>Loading student enquiries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fd-students-page">
      <div className="fd-page-header">
        <div>
          <span className="fd-page-kicker">Dashboard</span>
          <h2>Student Enquiry</h2>
          <p className="subtitle">
            Manage, review, and track student enquiries from your department.
          </p>
        </div>
      </div>

      <div className="fd-summary-grid">
        <div className="fd-summary-card">
          <div className="fd-summary-icon">
            <HiOutlineClipboardDocumentList />
          </div>
          <div>
            <span>Total Enquiries</span>
            <strong>{students.length}</strong>
          </div>
        </div>

        <div className="fd-summary-card">
          <div className="fd-summary-icon">
            <HiOutlineBuildingLibrary />
          </div>
          <div>
            <span>Department</span>
            <strong>{faculty?.department?.deptName || "—"}</strong>
          </div>
        </div>
      </div>

      <div className="fd-students-toolbar">
        <div className="fd-students-search">
          <HiOutlineMagnifyingGlass />
          <input
            type="text"
            placeholder="Search by name, email, phone, address or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="fd-students-filter-pill">
          <HiOutlineFunnel />
          <span>
            {filtered.length} of {students.length}
          </span>
        </div>
      </div>

      <div className="fd-enquiry-panel">
        <div className="fd-enquiry-panel-header">
          <span>Student Name</span>
          <span>Email Address</span>
          <span>Phone Number</span>
          <span>Course</span>
          <span>Action</span>
        </div>

        <div className="fd-student-cards">
          {filtered.length === 0 ? (
            <div className="fd-students-empty">
              <div className="fd-empty-icon">
                <HiOutlineUserGroup />
              </div>
              <h4>No enquiries found</h4>
              <p>
                {search
                  ? "No student enquiry matches your current search."
                  : "No students have submitted enquiries for your department yet."}
              </p>
            </div>
          ) : (
            filtered.map((student, index) => {
              const hasSent = !!getExistingEmail(student);
              return (
                <div
                  className="fd-student-card-new"
                  key={student.documentId || student.id}
                >
                  <div className="fd-student-main">
                    <div className="fd-card-body">
                      <div className="fd-card-title-row">
                        <h4>{student.Name || "—"}</h4>
                        <span className="fd-student-id">ENQ-{index + 1}</span>
                      </div>

                      <div className="fd-card-details">
                        <span>
                          <HiOutlineMapPin />
                          {student.Address || "Address not provided"}
                        </span>
                        <span>
                          <HiOutlineChatBubbleLeftRight />
                          {(student.message || "No message provided").slice(0, 60)}
                          {(student.message || "").length > 60 ? "..." : ""}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="fd-student-email">
                    <HiOutlineEnvelope />
                    <span>{student.Email || "—"}</span>
                  </div>

                  <div className="fd-student-phone">
                    <HiOutlinePhone />
                    <span>{student.Phone || "—"}</span>
                  </div>

                  <div className="fd-student-course">
                    <span>{student.course?.courseName || "—"}</span>
                  </div>

                  <div className="fd-action-group">
                    <button
                      type="button"
                      className="fd-btn-view"
                      onClick={() => setSelected(student)}
                      title="View enquiry"
                    >
                      <HiOutlineEye />
                      <span>View</span>
                    </button>
                    {canSendEmail && (
                      <button
                        type="button"
                        className={`fd-btn-send ${hasSent ? "is-sent" : ""}`}
                        onClick={() => openSend(student)}
                        title={hasSent ? "Previously sent. Click to resend." : "Send response"}
                      >
                        {hasSent ? <HiOutlineCheckBadge /> : <HiOutlinePaperAirplane />}
                        <span>{hasSent ? "Sent" : "Send"}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {selected && (
        <div className="fd-modal-overlay" onClick={() => setSelected(null)}>
          <div className="fd-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="fd-modal-close"
              onClick={() => setSelected(null)}
            >
              <HiOutlineXMark />
            </button>

            <div className="fd-modal-header">
              <div className="fd-modal-avatar">
                {selected.Name?.charAt(0)?.toUpperCase() || "S"}
              </div>

              <div>
                <span className="fd-modal-kicker">Student Enquiry</span>
                <h3>{selected.Name || "—"}</h3>
                <span className="fd-modal-badge">
                  {selected.course?.courseName || "Course not selected"}
                </span>
              </div>
            </div>

            <div className="fd-modal-body">
              <div className="fd-modal-grid">
                <div className="fd-modal-info-card">
                  <HiOutlineEnvelope />
                  <span>Email</span>
                  <strong>{selected.Email || "—"}</strong>
                </div>

                <div className="fd-modal-info-card">
                  <HiOutlinePhone />
                  <span>Phone</span>
                  <strong>{selected.Phone || "—"}</strong>
                </div>

                <div className="fd-modal-info-card">
                  <HiOutlineAcademicCap />
                  <span>Course</span>
                  <strong>{selected.course?.courseName || "—"}</strong>
                </div>

                <div className="fd-modal-info-card">
                  <HiOutlineCalendarDays />
                  <span>Duration</span>
                  <strong>{selected.course?.duration || "—"}</strong>
                </div>
              </div>

              <div className="fd-modal-address">
                <HiOutlineMapPin />
                <div>
                  <span>Address</span>
                  <p>{selected.Address || "—"}</p>
                </div>
              </div>

              <div className="fd-modal-message">
                <HiOutlineChatBubbleLeftRight />
                <div>
                  <span>Message</span>
                  <p>{selected.message || "No message provided."}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {sendTarget && (
        <div className="fd-modal-overlay" onClick={() => setSendTarget(null)}>
          <div className="fd-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="fd-modal-close"
              onClick={() => setSendTarget(null)}
            >
              <HiOutlineXMark />
            </button>

            <div className="fd-modal-header">
              <div className="fd-modal-avatar">
                {sendTarget.Name?.charAt(0)?.toUpperCase() || "S"}
              </div>
              <div>
                <span className="fd-modal-kicker">
                  {getExistingEmail(sendTarget) ? "Resend Response" : "Send Response"}
                </span>
                <h3>{sendTarget.Name || "—"}</h3>
              </div>
            </div>

            <div className="fd-modal-body">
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
                  onChange={(e) => setSendSubject(e.target.value)}
                />
              </div>
              <div className="se-field">
                <label>Message</label>
                <textarea
                  rows={5}
                  placeholder="Write your response message..."
                  value={sendMessage}
                  onChange={(e) => setSendMessage(e.target.value)}
                />
              </div>
            </div>

            <div className="fd-modal-footer">
              <button
                type="button"
                className="fd-btn-cancel"
                onClick={() => setSendTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="fd-btn-submit"
                onClick={handleSend}
                disabled={sending}
              >
                {sending ? (
                  <>
                    <span className="fd-btn-spinner" />
                    Sending...
                  </>
                ) : (
                  <>
                    <HiOutlinePaperAirplane />
                    {getExistingEmail(sendTarget) ? "Resend" : "Send"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

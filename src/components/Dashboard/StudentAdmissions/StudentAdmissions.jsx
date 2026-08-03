import { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineXMark,
  HiOutlineMagnifyingGlass,
  HiOutlineFunnel,
  HiOutlineClipboardDocumentList,
  HiOutlineUser,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineArrowPath,
  HiOutlineCurrencyRupee,
  HiOutlineDocumentText,
} from "react-icons/hi2";
import config from "../../../config";
import { getMediaUrl } from "../../../utils/media.js";
import usePermissions from "../../../hooks/usePermissions";
import AdmissionReceipt from "../../AdmissionReceipt/AdmissionReceipt";
import FeeReceiptPDF from "../../FeeReceipt/FeeReceiptPDF";
import "./StudentAdmissions.css";

const ADMISSION_STATUSES = ["Pending", "Approved", "Rejected", "Waitlisted"];
const PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refunded"];
const GENDERS = ["Male", "Female", "Other"];
const SEMESTER_OPTIONS = ["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"];
const STUDENT_CATEGORIES = ["Open", "OBC", "SC", "ST", "VJNT", "NT", "SBC", "EWS", "TFWS", "Other"];

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const formatDateDisplay = (dateStr) => {
  if (!dateStr || typeof dateStr !== "string") return "\u2014";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

/* ─── Reusable Components ─── */

function SummaryCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="sa-summary-card">
      <div className={`sa-summary-icon ${color || "navy"}`}>
        <Icon />
      </div>
      <div className="sa-summary-body">
        <span className="sa-summary-label">{label}</span>
        <strong className="sa-summary-value">{value}</strong>
        {sub && <span className="sa-summary-sub">{sub}</span>}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Approved: { bg: "#ECFDF5", text: "#065F46", dot: "#059669", icon: HiOutlineCheckCircle },
    Pending: { bg: "#FFF7ED", text: "#9A3412", dot: "#EA580C", icon: HiOutlineClock },
    Rejected: { bg: "#FEF2F2", text: "#991B1B", dot: "#DC2626", icon: HiOutlineXCircle },
    Waitlisted: { bg: "#EFF6FF", text: "#1E40AF", dot: "#3B82F6", icon: HiOutlineArrowPath },
  };
  const s = styles[status];
  if (!s) return <span className="sa-status-badge">\u2014</span>;
  const Icon = s.icon;
  return (
    <span className="sa-status-badge" style={{ background: s.bg, color: s.text }}>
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
    <span className="sa-course-badge" style={{ background: c.bg, color: c.text, borderColor: c.border }}>
      {name || "\u2014"}
    </span>
  );
}

function FeeProgressBar({ paid, total }) {
  if (total == null || total === 0) return <span className="sa-fee-label">\u2014</span>;
  const pct = Math.min(100, Math.round(((paid || 0) / total) * 100));
  return (
    <div className="sa-fee-progress">
      <div className="sa-fee-bar">
        <div className="sa-fee-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="sa-fee-label">{paid ? paid.toLocaleString() : "0"} / {total.toLocaleString()}</span>
    </div>
  );
}

function Skeleton({ width, height, rounded }) {
  return (
    <div
      className="sa-skeleton"
      style={{ width: width || "100%", height: height || "16px", borderRadius: rounded || "6px" }}
    />
  );
}

function LoadingSkeleton() {
  return (
    <div className="sa-page">
      <div className="sa-summary-grid">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="sa-summary-card" style={{ padding: "20px" }}>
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
        <Skeleton width="100%" height="52px" />
      </div>
      <div style={{ marginTop: 12 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ display: "flex", gap: 12, padding: "14px 16px", borderBottom: "1px solid #F1F5F9" }}>
            <Skeleton width="36px" height="36px" rounded="50%" />
            <div style={{ flex: 1, display: "flex", gap: 12, alignItems: "center" }}>
              <Skeleton width="160px" />
              <Skeleton width="140px" />
              <Skeleton width="180px" />
              <Skeleton width="80px" />
              <Skeleton width="100px" />
              <Skeleton width="120px" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ hasFilters, onReset }) {
  return (
    <div className="sa-empty">
      <div className="sa-empty-icon">
        <HiOutlineClipboardDocumentList />
      </div>
      <h4 className="sa-empty-title">No admissions found</h4>
      <p className="sa-empty-desc">
        {hasFilters
          ? "No admissions match your current search or filters."
          : "No admission applications yet for your department."}
      </p>
      {hasFilters && (
        <button type="button" className="sa-btn sa-btn-ghost" onClick={onReset}>
          <HiOutlineArrowPath />
          Reset Filters
        </button>
      )}
    </div>
  );
}

function Pagination({ page, totalPages, total, pageSize, onPageChange, onPageSizeChange }) {
  return (
    <div className="sa-pagination">
      <div className="sa-pagination-info">
        <span className="sa-pagination-text">
          Showing <strong>{(page - 1) * pageSize + 1}</strong>\u2013<strong>{Math.min(page * pageSize, total)}</strong> of <strong>{total}</strong>
        </span>
        <select
          className="sa-pagination-size"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          aria-label="Page size"
        >
          {[10, 20, 50, 100].map((s) => (
            <option key={s} value={s}>{s} / page</option>
          ))}
        </select>
      </div>
      <div className="sa-pagination-controls">
        <button
          type="button"
          className="sa-btn sa-btn-page"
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
              className={`sa-btn sa-btn-page ${p === page ? "is-active" : ""}`}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          );
        })}
        <button
          type="button"
          className="sa-btn sa-btn-page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default function StudentAdmissions({ faculty }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [saving, setSaving] = useState(false);

  const [payItem, setPayItem] = useState(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [paySaving, setPaySaving] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  const [payForm, setPayForm] = useState({
    paymentAmount: "",
    Paymethod: "Cash",
    paymentDate: todayStr(),
    baseFee: 0,
    reimbursementAmount: 0,
    examFee: 0,
    developmentFee: 0,
    labBreakageFee: 0,
    libraryFee: 0,
    gymkhanaFee: 0,
  });

  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [formLoading, setFormLoading] = useState(true);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [logoUrl, setLogoUrl] = useState("");
  const [collegeAddress, setCollegeAddress] = useState("");

  const [form, setForm] = useState({
    applicationID: "",
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    Gender: "Male",
    address: "",
    department: "",
    course: "",
    Semester: "",
    admissionStatus: "Pending",
    paymentStatus: "Pending",
    studnetCategory: "",
    });

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { canCreate, canUpdate, canDelete } = usePermissions();
  const canCreateAdmission = canCreate("api::students-admission");
  const canEditAdmission = canUpdate("api::students-admission");
  const canDelAdmission = canDelete("api::students-admission");

  const deptDocId = faculty?.department?.documentId;

  const fetchAdmissions = useCallback(async () => {
    const token = localStorage.getItem("jwt");
    if (!token || !deptDocId) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/students-admissions?populate[course]=true&populate[department]=true&populate[studentPhoto]=true&filters[department][documentId][$eq]=${deptDocId}&sort[0]=createdAt:desc`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setItems(res?.data?.data || []);
    } catch (err) {
      console.error("Fetch admissions error:", err);
      toast.error("Failed to load admissions.");
    } finally {
      setLoading(false);
    }
  }, [deptDocId]);

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await axios.get(`${config.BASE_URL}/api/departments?populate=*`);
      setDepartments(res?.data?.data || []);
    } catch {
      toast.error("Unable to load departments.");
    }
  }, []);

  const fetchCourses = useCallback(async () => {
    try {
      const res = await axios.get(`${config.BASE_URL}/api/courses?populate=department`);
      setCourses(res?.data?.data || []);
    } catch {
      toast.error("Unable to load courses.");
    }
  }, []);

  useEffect(() => {
    fetchAdmissions();
    fetchDepartments();
    fetchCourses();
    axios
      .get(`${config.BASE_URL}/api/Navbars?populate=*`)
      .then((res) => {
        const logo = res?.data?.data?.[0]?.logo?.url;
        if (logo) setLogoUrl(`${config.BASE_URL}${logo}`);
      })
      .catch(() => {});
    axios
      .get(`${config.BASE_URL}/api/contact`)
      .then((res) => {
        const addr = res?.data?.data?.address;
        if (addr) setCollegeAddress(addr);
      })
      .catch(() => {});
  }, [faculty, fetchAdmissions, fetchDepartments, fetchCourses]);

  const computedFilteredCourses = useMemo(() => {
    if (!form.department) return [];
    return courses.filter(
      (c) => c.department && c.department.documentId === form.department
    );
  }, [form.department, courses]);

  useEffect(() => {
    setFilteredCourses(computedFilteredCourses);
    if (form.course && !computedFilteredCourses.find((c) => c.documentId === form.course)) {
      setForm((p) => ({ ...p, course: "" }));
    }
  }, [computedFilteredCourses, form.course]);

  useEffect(() => {
    if (departments.length || courses.length) {
      setFormLoading(false);
    }
  }, [departments, courses]);

  const generateApplicationID = useCallback(async () => {
    const token = localStorage.getItem("jwt");
    if (!token) return "ACSID10001";
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/students-admissions?sort[0]=applicationID:desc&pagination[pageSize]=1`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const last = res?.data?.data?.[0]?.applicationID;
      if (last && last.startsWith("ACSID")) {
        const num = parseInt(last.replace("ACSID", ""), 10) + 1;
        return `ACSID${String(num).padStart(5, "0")}`;
      }
      return "ACSID10001";
    } catch {
      return "ACSID10001";
    }
  }, []);

  const openCreate = async () => {
    if (!canCreateAdmission) {
      toast.error("You do not have permission to create admissions.");
      return;
    }
    setEditItem(null);
    setPhotoFile(null);
    setPhotoPreview(null);
    const nextId = await generateApplicationID();
    setForm({
      applicationID: nextId,
      fullName: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      Gender: "Male",
      address: "",
      department: deptDocId || "",
      course: "",
      Semester: "",
      admissionStatus: "Pending",
      paymentStatus: "Pending",
    });
    setShowModal(true);
  };

  const openEdit = (item) => {
    if (!canEditAdmission) {
      toast.error("You do not have permission to edit admissions.");
      return;
    }
    setEditItem(item);
    setPhotoFile(null);
    setPhotoPreview(
      item.studentPhoto?.url
        ? `${config.BASE_URL}${item.studentPhoto.url}`
        : item.studentPhoto?.formats?.thumbnail?.url
        ? `${config.BASE_URL}${item.studentPhoto.formats.thumbnail.url}`
        : null
    );
    setForm({
      applicationID: item.applicationID || "",
      fullName: item.fullName || "",
      email: item.email || "",
      phone: item.phone || "",
      dateOfBirth: item.dateOfBirth || "",
      Gender: item.Gender || "Male",
      address: item.address || "",
      department: item.department?.documentId || "",
      course: item.course?.documentId || "",
      Semester: item.Semester || "",
      admissionStatus: item.admissionStatus || "Pending",
      paymentStatus: item.paymentStatus || "Pending",
      studnetCategory: item.studnetCategory || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditItem(null);
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Photo must be under 5MB.");
        return;
      }
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (!form.fullName.trim()) {
      toast.error("Full name is required.");
      return;
    }
    if (!/^[a-zA-Z\s]+$/.test(form.fullName.trim())) {
      toast.error("Full name must contain only letters and spaces.");
      return;
    }
    if (!form.email.trim()) {
      toast.error("Email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!form.phone.trim()) {
      toast.error("Phone number is required.");
      return;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }
    if (!form.dateOfBirth) {
      toast.error("Date of birth is required.");
      return;
    }
    if (form.dateOfBirth > todayStr()) {
      toast.error("Date of birth cannot be in the future.");
      return;
    }
    if (!form.Gender) {
      toast.error("Gender is required.");
      return;
    }
    if (!form.address.trim()) {
      toast.error("Address is required.");
      return;
    }
    if (form.address.trim().length < 5 || form.address.trim().length > 150) {
      toast.error("Address must be between 5 and 150 characters.");
      return;
    }
    if (!form.department) {
      toast.error("Department is required.");
      return;
    }
    if (!form.course) {
      toast.error("Course is required.");
      return;
    }
    if (!form.admissionStatus) {
      toast.error("Admission status is required.");
      return;
    }
    if (!form.paymentStatus) {
      toast.error("Payment status is required.");
      return;
    }
    if (!form.studnetCategory) {
      toast.error("Category is required.");
      return;
    }

    const token = localStorage.getItem("jwt");
    if (!token) {
      toast.error("Session expired. Please login again.");
      return;
    }

    setSaving(true);
    try {
      let photoId = null;

      if (photoFile) {
        const uploadData = new FormData();
        uploadData.append("files", photoFile);
        const uploadRes = await axios.post(
          `${config.BASE_URL}/api/upload`,
          uploadData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        photoId = uploadRes?.data?.[0]?.id;
      }

      const payload = {
        data: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          dateOfBirth: form.dateOfBirth,
          Gender: form.Gender,
          address: form.address.trim(),
          Semester: form.Semester || null,
          admissionStatus: form.admissionStatus,
          paymentStatus: form.paymentStatus,
          studnetCategory: form.studnetCategory,
          department: { connect: [form.department] },
          course: { connect: [form.course] },
        },
      };

      if (!editItem) {
        payload.data.applicationID = form.applicationID;
      }

      if (photoId) {
        payload.data.studentPhoto = photoId;
      }

      let admissionDocId;
      if (editItem) {
        admissionDocId = editItem.documentId || editItem.id;
        await axios.put(
          `${config.BASE_URL}/api/students-admissions/${admissionDocId}`,
          { data: payload.data },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Admission updated successfully.");
      } else {
        const createRes = await axios.post(
          `${config.BASE_URL}/api/students-admissions`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        admissionDocId = createRes?.data?.data?.documentId || createRes?.data?.data?.id;
        toast.success("Admission created successfully.");
      }

      if (admissionDocId && form.course && form.studnetCategory) {
        try {
          const feeRes = await axios.get(
            `${config.BASE_URL}/api/fee-structures?filters[course][documentId][$eq]=${form.course}&filters[studnetCategory][$eq]=${form.studnetCategory}&populate=*&pagination[pageSize]=1`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const feeData = feeRes?.data?.data?.[0];
          const courseRes = await axios.get(
            `${config.BASE_URL}/api/courses/${form.course}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const courseData = courseRes?.data?.data;
          if (feeData && courseData) {
            const baseFee = Number(courseData.baseFeeAmount || 0);
            const reimbursement = Number(feeData.reimbursementAmount || 0);
            const remainingBase = Math.max(0, baseFee - reimbursement);
            const totalPayable = remainingBase
              + Number(feeData.examFee || 0)
              + Number(feeData.developmentFee || 0)
              + Number(feeData.labBreakageFee || 0)
              + Number(feeData.libraryFee || 0)
              + Number(feeData.gymkhanaFee || 0);

            const currentPaid = Number(editItem?.totalPaidFee || 0);
            const remainingFee = Math.max(0, totalPayable - currentPaid);

            await axios.put(
              `${config.BASE_URL}/api/students-admissions/${admissionDocId}`,
              {
                data: {
                  totalPayableFee: totalPayable,
                  totalPaidFee: currentPaid > 0 ? currentPaid : 0,
                  remainingFee,
                  paymentStatus: remainingFee <= 0 ? "Paid" : "Pending",
                },
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );
          }
        } catch (feeErr) {
          console.error("Fee calculation error:", feeErr);
        }
      }

      closeModal();
      fetchAdmissions();
    } catch (err) {
      const status = err.response?.status;
      const errorData = err.response?.data?.error;
      const errorMsg = errorData?.message;
      const errorDetails = errorData?.details;
      if (status === 403) {
        toast.error("You do not have permission. Contact the admin.");
      } else if (status === 400 && errorMsg) {
        const detail = errorDetails?.field || errorDetails?.key || errorDetails?.param || "";
        toast.error(detail ? `${errorMsg} (${detail})` : errorMsg);
      } else if (errorMsg) {
        toast.error(errorMsg);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
      console.error("Save admission error:", err.response?.data || err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete admission for "${item.fullName || "Unknown"}" (${item.applicationID || ""})?`)) return;

    const token = localStorage.getItem("jwt");
    if (!token) return;

    try {
      const docId = item.documentId || item.id;
      await axios.delete(`${config.BASE_URL}/api/students-admissions/${docId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Admission deleted.");
      fetchAdmissions();
    } catch (err) {
      const status = err.response?.status;
      if (status === 403) {
        toast.error("You do not have permission to delete. Contact the admin.");
      } else {
        toast.error("Failed to delete admission.");
      }
    }
  };

  const openPayModal = async (item) => {
    setPayItem(item);
    setPayForm({
      paymentAmount: String(item.remainingFee || 0),
      Paymethod: "Cash",
      paymentDate: todayStr(),
      baseFee: 0,
      reimbursementAmount: 0,
      examFee: 0,
      developmentFee: 0,
      labBreakageFee: 0,
      libraryFee: 0,
      gymkhanaFee: 0,
    });
    setShowPayModal(true);
    setPayLoading(true);

    try {
      const token = localStorage.getItem("jwt");
      const courseId = item.course?.documentId || item.course?.id;
      const category = item.studnetCategory;

      if (token && courseId && category) {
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
        const baseFee = Number(courseData?.baseFeeAmount || 0);

        setPayForm((prev) => ({
          ...prev,
          baseFee,
          reimbursementAmount: Number(feeData?.reimbursementAmount || 0),
          examFee: Number(feeData?.examFee || 0),
          developmentFee: Number(feeData?.developmentFee || 0),
          labBreakageFee: Number(feeData?.labBreakageFee || 0),
          libraryFee: Number(feeData?.libraryFee || 0),
          gymkhanaFee: Number(feeData?.gymkhanaFee || 0),
        }));
      }
    } catch (err) {
      console.error("Failed to load fee structure:", err);
    } finally {
      setPayLoading(false);
    }
  };

  const closePayModal = () => {
    setShowPayModal(false);
    setPayItem(null);
    setPaySaving(false);
  };

  const generateReceiptNumber = (admissionId) => {
    const year = new Date().getFullYear();
    const short = (admissionId || "").slice(-6).toUpperCase();
    return `FEE-${year}-${short}`;
  };

  const handlePayFee = async () => {
    const token = localStorage.getItem("jwt");
    if (!token || !payItem) return;

    const amount = Number(payForm.paymentAmount);
    if (!amount || amount <= 0) {
      toast.error("Enter a valid payment amount.");
      return;
    }

    setPaySaving(true);
    try {
      const currentPaid = Number(payItem.totalPaidFee || 0);
      const currentRemaining = Number(payItem.remainingFee || 0);
      const newTotalPaid = currentPaid + amount;
      const newRemaining = Math.max(0, currentRemaining - amount);
      const newStatus = newRemaining <= 0 ? "Paid" : "Pending";
      const receiptNumber = generateReceiptNumber(payItem.documentId || payItem.id);
      const totalPayable = Number(payItem.totalPayableFee || 0);

      const baseFeeN = Number(payForm.baseFee) || 0;
      const reimbursementN = Number(payForm.reimbursementAmount) || 0;
      const examFeeN = Number(payForm.examFee) || 0;
      const devFeeN = Number(payForm.developmentFee) || 0;
      const libFeeN = Number(payForm.libraryFee) || 0;
      const gymFeeN = Number(payForm.gymkhanaFee) || 0;

      const receiptPayload = {
        data: {
          receiptNumber,
          paymentAmount: amount,
          paymentDate: payForm.paymentDate,
          Paymethod: payForm.Paymethod,
          baseFee: baseFeeN,
          reimbursementAmount: reimbursementN,
          examFee: examFeeN,
          developmentFee: devFeeN,
          libraryFee: libFeeN,
          gymkhanaFee: gymFeeN,
          totalPayableFee: totalPayable,
          previousPaidFee: currentPaid,
          currentPaymentAmount: amount,
          totalPaidFee: newTotalPaid,
          remainingFee: newRemaining,
          students_admission: payItem.documentId || payItem.id,
        },
      };

      await axios.post(`${config.BASE_URL}/api/fee-receipts`, receiptPayload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const admissionPayload = {
        data: {
          totalPaidFee: newTotalPaid,
          remainingFee: newRemaining,
          paymentStatus: newStatus,
        },
      };

      await axios.put(
        `${config.BASE_URL}/api/students-admissions/${payItem.documentId || payItem.id}`,
        admissionPayload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(`Payment of ₹${amount.toLocaleString()} recorded.`);
      closePayModal();
      fetchAdmissions();
    } catch (err) {
      const msg = err.response?.data?.error?.message || "Failed to record payment.";
      toast.error(msg);
    } finally {
      setPaySaving(false);
    }
  };

  const filtered = useMemo(() => {
    let result = items;
    if (filterStatus !== "All") {
      result = result.filter((i) => i.admissionStatus === filterStatus);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          (i.fullName || "").toLowerCase().includes(q) ||
          (i.applicationID || "").toLowerCase().includes(q) ||
          (i.Gender || "").toLowerCase().includes(q) ||
          (i.course?.courseName || "").toLowerCase().includes(q)
      );
    }
    return result;
  }, [items, search, filterStatus]);

  const summary = useMemo(() => {
    const total = items.length;
    const pending = items.filter((i) => i.admissionStatus === "Pending").length;
    const approved = items.filter((i) => i.admissionStatus === "Approved").length;
    const rejected = items.filter((i) => i.admissionStatus === "Rejected").length;
    const waitlisted = items.filter((i) => i.admissionStatus === "Waitlisted").length;
    return { total, pending, approved, rejected, waitlisted };
  }, [items]);

  const paginatedItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const totalPages = Math.ceil(filtered.length / pageSize);

  useEffect(() => { setPage(1); }, [search, filterStatus]);

  const formatDate = (d) => {
    if (!d) return "\u2014";
    try { return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }
    catch { return "\u2014"; }
  };

  const resetFilters = () => {
    setSearch("");
    setFilterStatus("All");
    setPage(1);
  };

  const hasFilters = search || filterStatus !== "All";

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="sa-page">
      <div className="sa-header">
        <div>
          <span className="sa-kicker">Student Panel</span>
          <h2>Student Admissions</h2>
          <p className="sa-subtitle">Manage student admission applications for your department.</p>
        </div>
        {canCreateAdmission && (
          <button type="button" className="sa-btn sa-btn-primary sa-btn-create" onClick={openCreate}>
            <span className="sa-btn-create-icon"><HiOutlinePlus /></span>
            <span className="sa-btn-create-text">New Admission</span>
          </button>
        )}
      </div>

      <div className="sa-status-tabs">
        {["All", "Pending", "Approved", "Rejected", "Waitlisted"].map((s) => (
          <button
            key={s}
            type="button"
            className={`sa-status-tab ${filterStatus === s ? "is-active" : ""}`}
            onClick={() => setFilterStatus(s)}
          >
            {s}
            <span className="sa-tab-count">{s === "All" ? summary.total : (summary[s.toLowerCase()] || 0)}</span>
          </button>
        ))}
      </div>

      <div className="sa-toolbar">
        <div className="sa-toolbar-left">
          <div className="sa-search">
            <HiOutlineMagnifyingGlass />
            <input
              type="text"
              placeholder="Search by name, ID, course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="sa-toolbar-right">
          <span className="sa-toolbar-count">{filtered.length} of {items.length}</span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState hasFilters={hasFilters} onReset={resetFilters} />
      ) : (
        <>
        <div className="sa-table-wrap">
          <table className="sa-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Fee Summary</th>
                <th>Status</th>
                <th>Admission Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedItems.map((item) => {
                const canPay = (item.remainingFee || 0) > 0;
                return (
                  <tr key={item.documentId || item.id}>
                    <td>
                      <div className="sa-student-cell">
                        {item.studentPhoto?.url ? (
                          <img src={getMediaUrl(item.studentPhoto)} alt="" className="sa-avatar" />
                        ) : item.studentPhoto?.formats?.thumbnail?.url ? (
                          <img src={getMediaUrl(item.studentPhoto, ["thumbnail"])} alt="" className="sa-avatar" />
                        ) : (
                          <div className="sa-avatar-placeholder">
                            <HiOutlineUser />
                          </div>
                        )}
                        <div>
                          <div className="sa-student-name">{item.fullName || "\u2014"}</div>
                          <div className="sa-student-id">{item.applicationID || "\u2014"}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="sa-course-text">{item.course?.courseName || "\u2014"}</span>
                    </td>
                    <td>
                      <FeeProgressBar paid={item.totalPaidFee} total={item.totalPayableFee} />
                    </td>
                    <td>
                      <StatusBadge status={item.admissionStatus} />
                    </td>
                    <td>
                      <div className="sa-date-cell">
                        <span className="sa-date-text">{formatDate(item.createdAt)}</span>
                      </div>
                    </td>
                    <td>
                      <div className="sa-actions">
                        <button type="button" className="sa-action-btn sa-action-view" onClick={() => setViewItem(item)} title="View Details">
                          <HiOutlineEye />
                        </button>
                        {canEditAdmission && (
                          <button type="button" className="sa-action-btn sa-action-edit" onClick={() => openEdit(item)} title="Edit">
                            <HiOutlinePencilSquare />
                          </button>
                        )}
                        {canDelAdmission && (
                          <button type="button" className="sa-action-btn sa-action-delete" onClick={() => handleDelete(item)} title="Delete">
                            <HiOutlineTrash />
                          </button>
                        )}
                        {canPay && (
                          <button type="button" className="sa-action-btn sa-action-pay" onClick={() => openPayModal(item)} title="Record Payment">
                            <HiOutlineCurrencyRupee />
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
        {totalPages > 1 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
          />
        )}
        </>
      )}

      {showModal && (
        <div className="sa-modal-overlay" onClick={closeModal}>
          <div className="sa-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sa-modal-close" onClick={closeModal}>
              <HiOutlineXMark />
            </button>
            <div className="sa-modal-header">
              <h3>{editItem ? "Edit Admission" : "New Admission"}</h3>
            </div>
            <div className="sa-modal-body">
              <div className="sa-field">
                <label>Application ID</label>
                <input type="text" value={form.applicationID} disabled />
              </div>

              <div className="sa-row">
                <div className="sa-field">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    placeholder="Enter full name"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>
                <div className="sa-field">
                  <label>Date of Birth *</label>
                  <input
                    type="date"
                    max={todayStr()}
                    value={form.dateOfBirth}
                    onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                  />
                </div>
              </div>

              <div className="sa-row">
                <div className="sa-field">
                  <label>Email *</label>
                  <input
                    type="email"
                    placeholder="Enter email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="sa-field">
                  <label>Phone *</label>
                  <input
                    type="tel"
                    placeholder="10-digit phone number"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
                  />
                </div>
              </div>

              <div className="sa-row">
                <div className="sa-field">
                  <label>Gender *</label>
                  <select
                    value={form.Gender}
                    onChange={(e) => setForm({ ...form, Gender: e.target.value })}
                  >
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div className="sa-field">
                  <label>Department *</label>
                  {formLoading ? (
                    <div className="sa-field-skeleton" />
                  ) : (
                    <select
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                    >
                      <option value="">Select Department</option>
                      {departments.map((dept) => (
                        <option key={dept.documentId} value={dept.documentId}>
                          {dept.deptName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="sa-field">
                <label>Course *</label>
                {formLoading ? (
                  <div className="sa-field-skeleton" />
                ) : (
                  <select
                    value={form.course}
                    onChange={(e) => setForm({ ...form, course: e.target.value })}
                    disabled={!form.department}
                  >
                    <option value="">
                      {form.department ? "Select Course" : "Select department first"}
                    </option>
                    {filteredCourses.map((course) => (
                      <option key={course.documentId} value={course.documentId}>
                        {course.courseName}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="sa-field">
                <label>Category *</label>
                <select
                  value={form.studnetCategory}
                  onChange={(e) => setForm({ ...form, studnetCategory: e.target.value })}
                >
                  <option value="">Select category</option>
                  {STUDENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="sa-field">
                <label>Semester *</label>
                <select
                  value={form.Semester}
                  onChange={(e) => setForm({ ...form, Semester: e.target.value })}
                >
                  <option value="">Select Semester</option>
                  {SEMESTER_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="sa-field">
                <label>Address * (5-150 characters)</label>
                <textarea
                  rows={2}
                  placeholder="Enter address"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
                <span className="sa-char-count">{form.address.length}/150</span>
              </div>

              <div className="sa-row">
                <div className="sa-field">
                  <label>Admission Status *</label>
                  <select
                    value={form.admissionStatus}
                    onChange={(e) => setForm({ ...form, admissionStatus: e.target.value })}
                  >
                    {ADMISSION_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="sa-field">
                  <label>Payment Status *</label>
                  <select
                    value={form.paymentStatus}
                    onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sa-field">
                <label>Student Photo</label>
                <input type="file" accept="image/*" onChange={handlePhotoChange} />
                {photoPreview && (
                  <div className="sa-photo-preview">
                    <img src={photoPreview} alt="Preview" />
                  </div>
                )}
              </div>
            </div>
            <div className="sa-modal-footer">
              <button type="button" className="sa-btn sa-btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button type="button" className="sa-btn sa-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : editItem ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewItem && (
        <div className="sa-drawer-overlay" onClick={() => setViewItem(null)}>
          <div className="sa-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="sa-drawer-header">
              <h3>Admission Details</h3>
              <button type="button" className="sa-drawer-close" onClick={() => setViewItem(null)}>
                <HiOutlineXMark />
              </button>
            </div>
            <div className="sa-drawer-body">
              {viewItem.studentPhoto?.url && (
                <div className="sa-view-photo">
                  <img src={getMediaUrl(viewItem.studentPhoto)} alt={viewItem.fullName} />
                </div>
              )}

              <div className="sa-drawer-field">
                <label>Application ID</label>
                <p>{viewItem.applicationID || "\u2014"}</p>
              </div>

              <div className="sa-drawer-field">
                <label>Full Name</label>
                <p>{viewItem.fullName || "\u2014"}</p>
              </div>

              <div className="sa-drawer-field">
                <label>Email</label>
                <p>{viewItem.email || "\u2014"}</p>
              </div>

              <div className="sa-drawer-field">
                <label>Phone</label>
                <p>{viewItem.phone || "\u2014"}</p>
              </div>

              <div className="sa-drawer-row">
                <div className="sa-drawer-field">
                  <label>Date of Birth</label>
                  <p>{formatDateDisplay(viewItem.dateOfBirth)}</p>
                </div>
                <div className="sa-drawer-field">
                  <label>Gender</label>
                  <p>{viewItem.Gender || "\u2014"}</p>
                </div>
              </div>

              <div className="sa-drawer-row">
                <div className="sa-drawer-field">
                  <label>Department</label>
                  <p>{viewItem.department?.deptName || "\u2014"}</p>
                </div>
                <div className="sa-drawer-field">
                  <label>Course</label>
                  <p>{viewItem.course?.courseName || "\u2014"}</p>
                </div>
              </div>

              <div className="sa-drawer-field">
                <label>Semester</label>
                <p>{viewItem.Semester || "\u2014"}</p>
              </div>

              <div className="sa-drawer-field">
                <label>Address</label>
                <p className="sa-drawer-address">{viewItem.address || "\u2014"}</p>
              </div>

              <div className="sa-drawer-row">
                <div className="sa-drawer-field">
                  <label>Admission Status</label>
                  <StatusBadge status={viewItem.admissionStatus} />
                </div>
                <div className="sa-drawer-field">
                  <label>Payment Status</label>
                  <StatusBadge status={viewItem.paymentStatus} />
                </div>
              </div>

              <div className="sa-drawer-row">
                <div className="sa-drawer-field">
                  <label>Total Payable</label>
                  <p className="sa-drawer-amount">{viewItem.totalPayableFee != null ? `\u20B9${viewItem.totalPayableFee.toLocaleString()}` : "\u2014"}</p>
                </div>
                <div className="sa-drawer-field">
                  <label>Total Paid</label>
                  <p className="sa-drawer-amount sa-drawer-paid">{viewItem.totalPaidFee != null ? `\u20B9${viewItem.totalPaidFee.toLocaleString()}` : "\u2014"}</p>
                </div>
                <div className="sa-drawer-field">
                  <label>Remaining</label>
                  <p className={`sa-drawer-amount ${(viewItem.remainingFee || 0) > 0 ? "sa-drawer-due" : "sa-drawer-paid"}`}>{viewItem.remainingFee != null ? `\u20B9${viewItem.remainingFee.toLocaleString()}` : "\u2014"}</p>
                </div>
              </div>

              {viewItem.totalPayableFee != null && viewItem.totalPaidFee != null && (
                <div className="sa-drawer-field">
                  <label>Fee Progress</label>
                  <FeeProgressBar paid={viewItem.totalPaidFee} total={viewItem.totalPayableFee} />
                </div>
              )}

              <div className="sa-drawer-row">
                <div className="sa-drawer-field">
                  <label>Created</label>
                  <p>{viewItem.createdAt ? new Date(viewItem.createdAt).toLocaleDateString() : "\u2014"}</p>
                </div>
                <div className="sa-drawer-field">
                  <label>Last Updated</label>
                  <p>{viewItem.updatedAt ? new Date(viewItem.updatedAt).toLocaleDateString() : "\u2014"}</p>
                </div>
              </div>
            </div>
            <div className="sa-drawer-footer">
              <AdmissionReceipt
                applicationId={viewItem.applicationID}
                name={viewItem.fullName}
                email={viewItem.email}
                phone={viewItem.phone}
                dob={viewItem.dateOfBirth}
                gender={viewItem.Gender}
                address={viewItem.address}
                department={viewItem.department?.deptName}
                course={viewItem.course?.courseName}
                logo={logoUrl}
                collegeAddress={collegeAddress}
                className="sa-btn sa-btn-download"
              />
              {canEditAdmission && (
                <button
                  type="button"
                  className="sa-btn sa-btn-primary"
                  onClick={() => { setViewItem(null); openEdit(viewItem); }}
                >
                  <HiOutlinePencilSquare />
                  Edit
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showPayModal && payItem && (
        <div className="sa-modal-overlay" onClick={closePayModal}>
          <div className="sa-modal sa-modal-lg" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sa-modal-close" onClick={closePayModal}>
              <HiOutlineXMark />
            </button>
            <div className="sa-modal-header">
              <h3><HiOutlineCurrencyRupee /> Record Payment</h3>
            </div>
            <div className="sa-modal-body">
              {payLoading ? (
                <div className="sa-loader" style={{ padding: "40px 0" }}>
                  <div className="sa-spinner" />
                  <p>Loading fee structure...</p>
                </div>
              ) : (
              <>
              <div className="sa-field">
                <label>Student</label>
                <p className="sa-value" style={{ fontWeight: 700 }}>{payItem.fullName} ({payItem.applicationID})</p>
              </div>
              <div className="sa-row">
                <div className="sa-field">
                  <label>Course / Semester</label>
                  <p className="sa-value">{payItem.course?.courseName || "\u2014"} / {payItem.Semester || "\u2014"}</p>
                </div>
                <div className="sa-field">
                  <label>Category</label>
                  <p className="sa-value">{payItem.studnetCategory || "\u2014"}</p>
                </div>
              </div>

              <div style={{ borderTop: "1px solid #e5e7eb", margin: "12px 0", paddingTop: 12 }}>
                <div className="sa-field">
                  <label>Fee Breakdown</label>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, marginTop: 6 }}>
                    <tbody>
                      {[
                        { label: "Base Fee", value: payForm.baseFee },
                        { label: "Reimbursement", value: payForm.reimbursementAmount },
                        { label: "Exam Fee", value: payForm.examFee },
                        { label: "Development Fee", value: payForm.developmentFee },
                        { label: "Library Fee", value: payForm.libraryFee },
                        { label: "Gymkhana Fee", value: payForm.gymkhanaFee },
                      ].map((f, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
                          <td style={{ padding: "6px 8px", color: "#475569", width: 200 }}>{f.label}</td>
                          <td style={{ padding: "6px 8px", textAlign: "right", fontWeight: 600 }}>{Number(f.value || 0).toLocaleString()}</td>
                        </tr>
                      ))}
                      <tr style={{ borderTop: "2px solid #d1d5db", background: "#f8fafc" }}>
                        <td style={{ padding: "6px 8px", fontWeight: 700 }}>Total Payable</td>
                        <td style={{ padding: "6px 8px", textAlign: "right", fontWeight: 700 }}>{Number(payItem.totalPayableFee || 0).toLocaleString()}</td>
                      </tr>
                      <tr style={{ background: "#ecfdf5" }}>
                        <td style={{ padding: "6px 8px", fontWeight: 700, color: "#059669" }}>Total Paid</td>
                        <td style={{ padding: "6px 8px", textAlign: "right", fontWeight: 700, color: "#059669" }}>{Number(payItem.totalPaidFee || 0).toLocaleString()}</td>
                      </tr>
                      <tr style={{ background: (payItem.remainingFee || 0) > 0 ? "#fef2f2" : "#ecfdf5" }}>
                        <td style={{ padding: "6px 8px", fontWeight: 700, color: (payItem.remainingFee || 0) > 0 ? "#dc2626" : "#059669" }}>Remaining</td>
                        <td style={{ padding: "6px 8px", textAlign: "right", fontWeight: 700, color: (payItem.remainingFee || 0) > 0 ? "#dc2626" : "#059669" }}>{Number(payItem.remainingFee || 0).toLocaleString()}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 6, padding: "10px 14px", marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#166534" }}>Remaining After Payment</span>
                  <span style={{ fontSize: 18, fontWeight: 800, color: Math.max(0, (payItem.remainingFee || 0) - Number(payForm.paymentAmount || 0)) > 0 ? "#dc2626" : "#059669" }}>
                    {Math.max(0, (payItem.remainingFee || 0) - Number(payForm.paymentAmount || 0)).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="sa-row">
                <div className="sa-field">
                  <label>Payment Amount *</label>
                  <input
                    type="number"
                    min={0}
                    max={payItem.remainingFee || 0}
                    value={payForm.paymentAmount}
                    onChange={(e) => setPayForm({ ...payForm, paymentAmount: e.target.value })}
                  />
                  <span style={{ fontSize: 11, color: "#6b7280" }}>Max: {Number(payItem.remainingFee || 0).toLocaleString()}</span>
                </div>
                <div className="sa-field">
                  <label>Payment Method *</label>
                  <select
                    value={payForm.Paymethod}
                    onChange={(e) => setPayForm({ ...payForm, Paymethod: e.target.value })}
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Online">Online</option>
                  </select>
                </div>
              </div>

              <div className="sa-field">
                <label>Payment Date *</label>
                <input
                  type="date"
                  max={todayStr()}
                  value={payForm.paymentDate}
                  onChange={(e) => setPayForm({ ...payForm, paymentDate: e.target.value })}
                />
              </div>
            </>
            )}
            </div>
            <div className="sa-modal-footer">
              <button type="button" className="sa-btn sa-btn-secondary" onClick={closePayModal}>
                Cancel
              </button>
              <button type="button" className="sa-btn sa-btn-primary" onClick={handlePayFee} disabled={paySaving}>
                {paySaving ? "Recording..." : "Record Payment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

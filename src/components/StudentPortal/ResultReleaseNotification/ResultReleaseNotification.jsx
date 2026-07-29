import toast from "react-hot-toast";
import {
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineInformationCircle,
  HiOutlineXMark,
  HiOutlineCheckBadge,
} from "react-icons/hi2";

const TOAST_DURATION = 4500;

const toastStyles = {
  success: {
    borderLeft: "4px solid #16a34a",
  },
  error: {
    borderLeft: "4px solid #dc2626",
  },
  warning: {
    borderLeft: "4px solid #d97706",
  },
  info: {
    borderLeft: "4px solid #2563eb",
  },
};

const iconMap = {
  success: <HiOutlineCheckCircle size={20} style={{ color: "#16a34a", flexShrink: 0 }} />,
  error: <HiOutlineExclamationTriangle size={20} style={{ color: "#dc2626", flexShrink: 0 }} />,
  warning: <HiOutlineExclamationTriangle size={20} style={{ color: "#d97706", flexShrink: 0 }} />,
  info: <HiOutlineInformationCircle size={20} style={{ color: "#2563eb", flexShrink: 0 }} />,
};

export function showReleaseNotification({ type = "success", title, message }) {
  const render = () => (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
        padding: "14px 16px",
        background: "#ffffff",
        borderRadius: "10px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)",
        borderLeft: toastStyles[type]?.borderLeft || "4px solid #6b7280",
        maxWidth: "420px",
        width: "100%",
        fontFamily: "'Share Tech', 'Segoe UI', system-ui, -apple-system, sans-serif",
      }}
    >
      {iconMap[type]}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#111827", lineHeight: 1.4 }}>
          {title}
        </div>
        <div style={{ fontSize: "0.8rem", color: "#6b7280", lineHeight: 1.5, marginTop: "2px" }}>
          {message}
        </div>
      </div>
    </div>
  );

  const options = {
    duration: TOAST_DURATION,
    style: {
      background: "transparent",
      boxShadow: "none",
      padding: 0,
    },
  };

  switch (type) {
    case "success":
      return toast.success(render, options);
    case "error":
      return toast.error(render, options);
    case "warning":
      return toast(render, { ...options, icon: null });
    case "info":
      return toast(render, { ...options, icon: null });
    default:
      return toast(render, options);
  }
}

export function showReleaseSuccess(count) {
  if (count === 1) {
    showReleaseNotification({
      type: "success",
      title: "Result Released Successfully",
      message: "The result has been released and is now available to the student.",
    });
  } else {
    showReleaseNotification({
      type: "success",
      title: "Results Released Successfully",
      message: `${count} results have been released and are now available to the respective students.`,
    });
  }
}

export function showReleaseError(error) {
  const msg =
    error?.response?.data?.error?.message ||
    error?.message ||
    "The results could not be released. Please try again.";
  showReleaseNotification({
    type: "error",
    title: "Unable to Release Results",
    message: msg,
  });
}

export function showNoSelectionWarning() {
  showReleaseNotification({
    type: "warning",
    title: "No Results Selected",
    message: "Please select at least one result before continuing.",
  });
}

export function showAlreadyReleased() {
  showReleaseNotification({
    type: "info",
    title: "Results Already Released",
    message: "The selected results are already available to the students.",
  });
}

export function ReleaseConfirmModal({
  open,
  count,
  isReleasing,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const single = count === 1;

  return (
    <div className="rrn-modal-overlay" onClick={isReleasing ? undefined : onCancel}>
      <div className="rrn-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rrn-modal-header">
          <div className="rrn-modal-icon rrn-icon-warning">
            <HiOutlineCheckBadge size={22} />
          </div>
          <h3>Release Results</h3>
        </div>
        <div className="rrn-modal-body">
          <p className="rrn-modal-message">
            {single
              ? "Are you sure you want to release this result? Once released, it will become available to the student."
              : `Are you sure you want to release these ${count} results? Once released, they will become available to the respective students.`}
          </p>
          <div className="rrn-modal-info-box">
            <HiOutlineInformationCircle size={16} style={{ color: "#2563eb", flexShrink: 0 }} />
            <span>This action cannot be undone. Released results will be immediately visible to students.</span>
          </div>
        </div>
        <div className="rrn-modal-footer">
          <button
            className="rrn-btn rrn-btn-ghost"
            onClick={onCancel}
            disabled={isReleasing}
          >
            Cancel
          </button>
          <button
            className="rrn-btn rrn-btn-primary"
            onClick={onConfirm}
            disabled={isReleasing}
          >
            {isReleasing ? (
              <>
                <span className="rrn-btn-spinner" />
                Releasing results...
              </>
            ) : (
              <>
                <HiOutlineCheckBadge size={16} />
                Release Results
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

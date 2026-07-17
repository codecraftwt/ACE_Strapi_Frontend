export default function ComingSoon({ message = "Content coming soon" }) {
  return (
    <div
      style={{
        padding: "60px 24px",
        textAlign: "center",
        borderRadius: "12px",
        border: "1px dashed var(--border)",
        color: "var(--text-muted)",
        fontSize: "16px",
      }}
    >
      {message}
    </div>
  );
}

export function formatDate(dateStr) {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatLongDate(dateStr) {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export function formatDay(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.getDate();
}

export function formatMonth(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { month: "long" });
}

export function formatYear(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.getFullYear();
}

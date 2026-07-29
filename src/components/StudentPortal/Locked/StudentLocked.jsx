export default function StudentLocked({ activeTab }) {
  const titles = {
    syllabus: "Syllabus",
    timetable: "Time Table",
    attendance: "Attendance Report",
    results: "Results",
  };

  return (
    <div className="sp-welcome">
      <div className="sp-welcome-card">
        <h1>{titles[activeTab] || "Section"}</h1>
        <p>This section will be available soon. Contact the administration for more information.</p>
      </div>
    </div>
  );
}

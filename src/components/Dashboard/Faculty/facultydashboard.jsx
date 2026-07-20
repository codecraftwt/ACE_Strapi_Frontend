import { useOutletContext } from "react-router-dom";

export default function FacultyDashboard() {
  const { faculty } = useOutletContext();
  const userName = faculty?.Name || "User";

  return (
    <div className="fd-welcome">
      <div className="fd-welcome-card">
        <h1>Welcome back, <span>{userName}</span>!</h1>
        <p>Faculty Panel — {faculty?.department?.deptName || "Department"}</p>
      </div>
    </div>
  );
}

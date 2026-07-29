import { useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import {
  HiOutlineUserGroup,
  HiOutlineMegaphone,
  HiOutlineClipboardDocumentCheck,
  HiOutlineDocumentText,
} from "react-icons/hi2";
import "./facultydashboard.css";

const cards = [
  { icon: HiOutlineUserGroup, label: "Enquiries", desc: "View & manage student enquiries", route: "/dashboard/students" },
  { icon: HiOutlineMegaphone, label: "Notices", desc: "Create & manage notices", route: "/dashboard/notices" },
  { icon: HiOutlineClipboardDocumentCheck, label: "Attendance", desc: "Mark & review attendance", route: "/dashboard/attendance" },
  { icon: HiOutlineDocumentText, label: "Exams", desc: "Exam scheduling & management", route: "/dashboard/exams" },
];

export default function FacultyDashboard() {
  const { faculty } = useOutletContext();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const userName = faculty?.Name || "User";
  const dept = faculty?.department?.deptName || "Department";

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`fdg-wrap ${visible ? "fdg-visible" : ""}`}>
      <div className="fdg-hero">
        <div className="fdg-hero-content">
          <h1 className="fdg-hero-title">Welcome back, <span>{userName}</span></h1>
          <p className="fdg-hero-sub">Faculty Panel &mdash; {dept}</p>
        </div>
      </div>

      <div className="fdg-cards">
        {cards.map((item, i) => {
          const Icon = item.icon;
          return (
            <div
              key={item.route}
              className="fdg-card"
              style={{ animationDelay: `${i * 100}ms` }}
              onClick={() => navigate(item.route)}
            >
              <div className="fdg-card-icon">
                <Icon />
              </div>
              <div className="fdg-card-body">
                <h3 className="fdg-card-label">{item.label}</h3>
                <p className="fdg-card-desc">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

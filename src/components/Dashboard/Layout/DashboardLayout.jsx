import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import "./DashboardLayout.css";

export default function DashboardLayout({
  children,
  tabs,
  activeTab,
  onTabClick,
  onLogout,
  userName,
  photoUrl,
  onViewProfile,
  onViewNotifications,
  studentExams,
  role,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="dashboard-layout fd-section">
      <Sidebar
        tabs={tabs}
        activeTab={activeTab}
        onTabClick={onTabClick}
        onLogout={onLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        studentExams={studentExams}
      />

      <div className="main-layout">
        <Topbar
          userName={userName}
          photoUrl={photoUrl}
          onViewProfile={onViewProfile}
          onViewNotifications={onViewNotifications}
          onLogout={onLogout}
          studentExams={studentExams}
          role={role}
          onOpenMobile={() => setMobileOpen(true)}
        />

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

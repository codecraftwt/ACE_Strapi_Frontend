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
  mobileOpen,
  onCloseMobile,
  studentExams,
  role,
}) {
  return (
    <div className="dashboard-layout fd-section">
      <Sidebar
        tabs={tabs}
        activeTab={activeTab}
        onTabClick={onTabClick}
        onLogout={onLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={onCloseMobile}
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
        />

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

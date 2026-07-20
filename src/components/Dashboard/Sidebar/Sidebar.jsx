import { useNavigate, useLocation } from "react-router-dom";
import {
  HiOutlineArrowRightOnRectangle,
  HiOutlineHome,
  HiOutlineXMark,
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineBell,
} from "react-icons/hi2";
import { useTheme } from "../../../context/ThemeContext";
import "./Sidebar.css";

function getActiveKeyFromPath(pathname, tabs) {
  if (!pathname) return null;
  let best = null;
  for (const tab of tabs) {
    if (tab.path && pathname === tab.path) return tab.key;
    if (tab.path && pathname.startsWith(tab.path + "/")) {
      if (!best || tab.path.length > best.length) {
        best = tab.key;
      }
    }
  }
  return best;
}

export default function Sidebar({
  tabs,
  activeTab,
  onTabClick,
  userName,
  photoUrl,
  onViewProfile,
  onLogout,
  mobileOpen,
  onCloseMobile,
  collegeName,
  collegeLogoUrl,
  studentExams,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const examCount = studentExams?.length || 0;

  const derivedActive = getActiveKeyFromPath(location.pathname, tabs);
  const currentActive = derivedActive || activeTab;

  return (
    <>
      <div
        className={`fd-sidebar-overlay ${mobileOpen ? "is-open" : ""}`}
        onClick={onCloseMobile}
      />

      <aside className={`fd-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <button
          type="button"
          className="fd-sidebar-close"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
        >
          <HiOutlineXMark />
        </button>

        <div className="fd-sidebar-inner">
          <div className="fd-sidebar-top">
            <div className="fd-sidebar-brand">
              <div className="fd-sidebar-brand-logo">
                {collegeLogoUrl ? (
                  <img src={collegeLogoUrl} alt={collegeName || "College"} />
                ) : (
                  <span>{collegeName?.charAt(0) || "C"}</span>
                )}
              </div>
              <div className="fd-sidebar-brand-info">
                <span className="fd-sidebar-brand-name">{collegeName || "College"}</span>
                <span className="fd-sidebar-brand-sub">Administration Portal</span>
              </div>
              {studentExams !== undefined && (
                <button
                  type="button"
                  className={`fd-bell-btn ${examCount > 0 ? "fd-bell-blink" : ""} ${currentActive === "notifications" ? "is-active" : ""}`}
                  onClick={() => onTabClick("notifications")}
                  aria-label="Notifications"
                >
                  <HiOutlineBell size={20} />
                  {examCount > 0 && (
                    <span className="fd-bell-badge">{examCount}</span>
                  )}
                </button>
              )}
            </div>

            <div className="fd-sidebar-divider" />

            <nav className="fd-sidebar-nav">
              <button
                type="button"
                className="fd-sidebar-link fd-sidebar-home"
                onClick={() => navigate("/")}
              >
                <span className="fd-sidebar-link-icon">
                  <HiOutlineHome />
                </span>
                <span className="fd-sidebar-link-text">Home</span>
              </button>

              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = currentActive === tab.key;

                return (
                  <button
                    type="button"
                    key={tab.key}
                    className={`fd-sidebar-link ${isActive ? "is-active" : ""}`}
                    onClick={() => {
                      onTabClick(tab.key, tab.path);
                      onCloseMobile?.();
                    }}
                  >
                    <span className="fd-sidebar-link-icon">
                      <Icon />
                    </span>
                    <span className="fd-sidebar-link-text">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="fd-sidebar-footer">
            <div className="fd-sidebar-user-card">
              <button
                type="button"
                className="fd-sidebar-user"
                onClick={() => {
                  onViewProfile();
                  onCloseMobile?.();
                }}
              >
                <div className="fd-sidebar-avatar">
                  {photoUrl ? (
                    <img src={photoUrl} alt={userName} />
                  ) : (
                    <span>{userName?.charAt(0)?.toUpperCase() || "U"}</span>
                  )}
                </div>

                <div className="fd-sidebar-user-info">
                  <strong>{userName || "User"}</strong>
                  <span>View Profile</span>
                </div>
              </button>

              <div className="fd-sidebar-user-actions">
                <button
                  type="button"
                  className="fd-sidebar-theme-btn"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                >
                  {theme === "dark" ? <HiOutlineSun /> : <HiOutlineMoon />}
                  <span>{theme === "dark" ? "Light" : "Dark"}</span>
                </button>

                <button
                  type="button"
                  className="fd-sidebar-logout-btn"
                  onClick={onLogout}
                >
                  <HiOutlineArrowRightOnRectangle />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <nav
        className="fd-mobile-bottom-nav"
        style={{ gridTemplateColumns: `repeat(${tabs.length + 3}, 1fr)` }}
      >
        <button
          type="button"
          className="fd-mobile-nav-item"
          onClick={() => navigate("/")}
        >
          <HiOutlineHome />
          <span>Home</span>
        </button>

        {studentExams !== undefined && (
          <button
            type="button"
            className={`fd-mobile-nav-item ${currentActive === "notifications" ? "is-active" : ""}`}
            onClick={() => onTabClick("notifications")}
            style={{ position: "relative" }}
          >
            <HiOutlineBell />
            {examCount > 0 && <span className="fd-mobile-bell-badge">{examCount}</span>}
            <span>Alerts</span>
          </button>
        )}

        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentActive === tab.key;

          return (
            <button
              type="button"
              key={tab.key}
              className={`fd-mobile-nav-item ${isActive ? "is-active" : ""}`}
              onClick={() => onTabClick(tab.key, tab.path)}
            >
              <Icon />
              <span>{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          className="fd-mobile-nav-item logout"
          onClick={onLogout}
        >
          <HiOutlineArrowRightOnRectangle />
          <span>Logout</span>
        </button>
      </nav>
    </>
  );
}

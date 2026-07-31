import { useLocation, useNavigate } from "react-router-dom";
import {
  HiOutlineXMark,
  HiOutlineBell,
  HiOutlineHome,
} from "react-icons/hi2";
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
  onLogout,
  mobileOpen,
  onCloseMobile,
  studentExams,
}) {
  const location = useLocation();
  const navigate = useNavigate();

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
              <div className="fd-sidebar-brand-info">
                <span className="fd-sidebar-brand-name">KIT College</span>
                <span className="fd-sidebar-brand-sub">Kolhapur</span>
              </div>
            </div>

            <div className="fd-sidebar-divider" />

            <nav className="fd-sidebar-nav">
              <button
                type="button"
                className={`fd-sidebar-link ${location.pathname === "/" ? "is-active" : ""}`}
                onClick={() => navigate("/")}
              >
                <span className="fd-sidebar-link-icon">
                  <HiOutlineHome />
                </span>
                <span className="fd-sidebar-link-text">Home</span>
              </button>

              {studentExams !== undefined && (
                <button
                  type="button"
                  className={`fd-sidebar-link ${currentActive === "notifications" ? "is-active" : ""}`}
                  onClick={() => onTabClick("notifications")}
                >
                  <span className="fd-sidebar-link-icon">
                    <HiOutlineBell />
                  </span>
                  <span className="fd-sidebar-link-text">Notifications</span>
                </button>
              )}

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
        </div>
      </aside>
    </>
  );
}

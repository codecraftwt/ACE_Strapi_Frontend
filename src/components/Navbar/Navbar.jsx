import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import config from "../../config.js";
import { useTheme } from "../../context/ThemeContext";
import "./Navbar.css";

/* ============================================================
   ANIMATION VARIANTS
   ============================================================ */
const dropdownVariants = {
  hidden: { opacity: 0, y: 8, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.96,
    transition: { duration: 0.15 },
  },
};

const flyoutVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    x: -8,
    transition: { duration: 0.12 },
  },
};

const mobileItemVariants = {
  hidden: { opacity: 0, x: 30 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

/* ============================================================
   SVG ICONS
   ============================================================ */
function ChevronDown({ size = 10 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function ChevronRight({ size = 10 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="9 6 15 12 9 18" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/* ============================================================
   DATA HELPERS
   ============================================================ */
function buildNavLinks(navitems) {
  if (!navitems?.length) return [];
  return navitems.map((item) => {
    const hasSubitems = item.subitems?.length > 0;
    if (!hasSubitems) {
      return {
        title: item.title,
        link: item.link || "/",
        hasDropdown: false,
      };
    }
    return {
      title: item.title,
      link: item.link || "#",
      hasDropdown: true,
      subitems: item.subitems.map((sub) => {
        const hasNested = sub.nestedNavitem?.length > 0;
        return {
          title: sub.title,
          link: sub.link || "#",
          hasFlyout: hasNested,
          nestedItems: hasNested
            ? sub.nestedNavitem.map((n) => ({
                title: n.title,
                link: n.link || "/",
              }))
            : [],
        };
      }),
    };
  });
}

function getLogoUrl(logo) {
  if (!logo?.url) return null;
  return logo.url.startsWith("http")
    ? logo.url
    : `${config.BASE_URL}${logo.url}`;
}

/* ============================================================
   COMPONENT
   ============================================================ */
export default function Navbar() {
  const [navData, setNavData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [activeFlyout, setActiveFlyout] = useState(null);
  const [flyoutSide, setFlyoutSide] = useState("right");

  const hoverTimeout = useRef(null);
  const flyoutTimeout = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("jwt")
  );

  /* ---------- Fetch navbar data ---------- */
  useEffect(() => {
    const fetchNavbar = async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/navbars?populate[logo]=true&populate[navitems][populate][subitems][populate][nestedNavitem]=true&populate[navbuttons]=true`
        );
        if (res.data?.length) setNavData(res.data[0]);
      } catch (err) {
        console.error("Navbar fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNavbar();
  }, []);

  /* ---------- Scroll ---------- */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ---------- Body lock ---------- */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  /* ---------- Close on route change ---------- */
  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setActiveFlyout(null);
  }, [location]);

  /* ---------- Auth ---------- */
  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("jwt"));
  }, [location]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("jwt");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    toast.success("Logged out");
    navigate("/");
  }, [navigate]);

  /* ---------- Derived ---------- */
  const collegeName = navData?.collegeName || "";
  const logoUrl = getLogoUrl(navData?.logo);
  const navLinks = buildNavLinks(navData?.navitems);
  const navButtons = navData?.navbuttons || [];

  /* ---------- Dropdown hover ---------- */
  const handleDropdownEnter = (title) => {
    clearTimeout(hoverTimeout.current);
    setActiveDropdown(title);
    setActiveFlyout(null);
  };

  const handleDropdownLeave = () => {
    hoverTimeout.current = setTimeout(() => {
      setActiveDropdown(null);
      setActiveFlyout(null);
    }, 120);
  };

  /* ---------- Flyout hover ---------- */
  const handleFlyoutEnter = (title, e) => {
    clearTimeout(flyoutTimeout.current);
    const rect = e.currentTarget.getBoundingClientRect();
    const flyoutWidth = 240;
    const spaceRight = window.innerWidth - rect.right;
    setFlyoutSide(spaceRight > flyoutWidth + 20 ? "right" : "left");
    setActiveFlyout(title);
  };

  const handleFlyoutLeave = () => {
    flyoutTimeout.current = setTimeout(() => {
      setActiveFlyout(null);
    }, 80);
  };

  /* ---------- Active check ---------- */
  const isActive = (href) => {
    if (!href || href === "#") return false;
    if (href === "/") return location.pathname === "/";
    return location.pathname.startsWith(href);
  };

  const hasActiveSub = (item) => {
    if (!item.subitems) return false;
    return item.subitems.some(
      (sub) =>
        isActive(sub.link) ||
        sub.nestedItems?.some((n) => isActive(n.link))
    );
  };

  /* ---------- Loading skeleton ---------- */
  if (loading) {
    return (
      <nav className="navbar-premium">
        <div className="nav-inner">
          <div className="nav-brand-skeleton" />
          <div className="nav-links-skeleton">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="nav-link-skeleton" />
            ))}
          </div>
        </div>
      </nav>
    );
  }

  return (
    <>
      <nav
        className={`navbar-premium ${scrolled ? "is-scrolled" : ""}`}
      >
        <div className="nav-inner">
          {/* -------- Brand -------- */}
          <Link to="/" className="nav-brand">
            <div className="nav-logo">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={collegeName}
                  className="nav-logo-img"
                />
              ) : (
                <span className="nav-logo-initial">
                  {collegeName.charAt(0) || "C"}
                </span>
              )}
            </div>
          </Link>

          {/* -------- Desktop Links -------- */}
          <div className="nav-links">
            {navLinks.map((item) => (
              <div
                key={item.title}
                className="nav-link-wrap"
                onMouseEnter={() =>
                  item.hasDropdown &&
                  handleDropdownEnter(item.title)
                }
                onMouseLeave={() =>
                  item.hasDropdown && handleDropdownLeave()
                }
              >
                {item.hasDropdown ? (
                  <button
                    className={`nav-link nav-link--drop ${
                      activeDropdown === item.title ||
                      hasActiveSub(item)
                        ? "is-active"
                        : ""
                    }`}
                  >
                    {item.title}
                    <ChevronDown />
                  </button>
                ) : (
                  <Link
                    to={item.link}
                    className={`nav-link ${
                      isActive(item.link) ? "is-active" : ""
                    }`}
                  >
                    {item.title}
                    {isActive(item.link) && (
                      <motion.span
                        className="nav-link-indicator"
                        layoutId="navIndicator"
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 30,
                        }}
                      />
                    )}
                  </Link>
                )}

                {/* -------- Dropdown -------- */}
                <AnimatePresence>
                  {item.hasDropdown &&
                    activeDropdown === item.title && (
                      <motion.div
                        className={`nav-dropdown ${
                          item.subitems.length > 6
                            ? "nav-dropdown--mega"
                            : ""
                        }`}
                        variants={dropdownVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        onMouseEnter={() =>
                          handleDropdownEnter(item.title)
                        }
                        onMouseLeave={handleDropdownLeave}
                      >
                        {item.subitems.map((sub) => (
                          <div
                            key={sub.title}
                            className="nav-dropdown-item-wrap"
                            onMouseEnter={(e) =>
                              sub.hasFlyout &&
                              handleFlyoutEnter(sub.title, e)
                            }
                            onMouseLeave={() =>
                              sub.hasFlyout &&
                              handleFlyoutLeave()
                            }
                          >
                            {sub.hasFlyout ? (
                              <span className="nav-dropdown-item nav-dropdown-item--parent">
                                <span>{sub.title}</span>
                                <ChevronRight />
                              </span>
                            ) : (
                              <Link
                                to={sub.link}
                                className="nav-dropdown-item"
                                onClick={handleDropdownLeave}
                              >
                                {sub.title}
                              </Link>
                            )}

                            {/* -------- Flyout (3rd level) -------- */}
                            <AnimatePresence>
                              {sub.hasFlyout &&
                                activeFlyout ===
                                  sub.title && (
                                  <motion.div
                                    className={`nav-flyout nav-flyout--${flyoutSide}`}
                                    variants={
                                      flyoutVariants
                                    }
                                    initial="hidden"
                                    animate="visible"
                                    exit="exit"
                                    onMouseEnter={() =>
                                      handleFlyoutEnter(
                                        sub.title
                                      )
                                    }
                                    onMouseLeave={
                                      handleFlyoutLeave
                                    }
                                  >
                                    <div className="nav-flyout-header">
                                      {sub.title}
                                    </div>
                                    {sub.nestedItems.map(
                                      (nested) => (
                                        <Link
                                          key={
                                            nested.title
                                          }
                                          to={
                                            nested.link
                                          }
                                          className="nav-flyout-item"
                                          onClick={() => {
                                            handleDropdownLeave();
                                            handleFlyoutLeave();
                                          }}
                                        >
                                          {nested.title}
                                        </Link>
                                      )
                                    )}
                                  </motion.div>
                                )}
                            </AnimatePresence>
                          </div>
                        ))}
                      </motion.div>
                    )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* -------- Actions -------- */}
          <div className="nav-actions">
            {navButtons.map((btn, i) => (
              <a
                key={i}
                href={btn.action || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="nav-cta"
              >
                {btn.buttontext}
              </a>
            ))}

            {isLoggedIn ? (
              <Link to="/dashboard" className="nav-login-btn">
                Dashboard
              </Link>
            ) : (
              <Link to="/login" className="nav-login-btn">
                Login
              </Link>
            )}

            <button
              className={`nav-hamburger ${
                mobileOpen ? "is-open" : ""
              }`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>

      {/* ============================================================
          MOBILE DRAWER
          ============================================================ */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="mobile-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="mobile-drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 35,
              }}
            >
              {/* Drawer header */}
              <div className="mobile-drawer-header">
                <div className="mobile-drawer-brand">
                  {logoUrl && (
                    <img
                      src={logoUrl}
                      alt=""
                      className="mobile-drawer-logo"
                    />
                  )}
                  <span className="mobile-drawer-title">
                    {collegeName}
                  </span>
                </div>
                <button
                  className="mobile-drawer-close"
                  onClick={() => setMobileOpen(false)}
                >
                  <CloseIcon />
                </button>
              </div>

              {/* Drawer body */}
              <div className="mobile-drawer-body">
                {navLinks.map((item, i) => (
                  <motion.div
                    key={item.title}
                    custom={i}
                    variants={mobileItemVariants}
                    initial="hidden"
                    animate="visible"
                    className="mobile-nav-item"
                  >
                    {item.hasDropdown ? (
                      <details className="mobile-nav-details">
                        <summary className="mobile-nav-summary">
                          {item.title}
                          <ChevronDown />
                        </summary>
                        <div className="mobile-sub">
                          {item.subitems.map((sub) =>
                            sub.hasFlyout ? (
                              <details
                                key={sub.title}
                                className="mobile-nav-details mobile-sub-details"
                              >
                                <summary className="mobile-nav-summary mobile-sub-summary">
                                  {sub.title}
                                  <ChevronDown
                                    size={8}
                                  />
                                </summary>
                                <div className="mobile-sub mobile-sub--nested">
                                  {sub.nestedItems.map(
                                    (nested) => (
                                      <Link
                                        key={
                                          nested.title
                                        }
                                        to={
                                          nested.link
                                        }
                                        className="mobile-sub-link"
                                        onClick={() =>
                                          setMobileOpen(
                                            false
                                          )
                                        }
                                      >
                                        {nested.title}
                                      </Link>
                                    )
                                  )}
                                </div>
                              </details>
                            ) : (
                              <Link
                                key={sub.title}
                                to={sub.link}
                                className="mobile-sub-link"
                                onClick={() =>
                                  setMobileOpen(false)
                                }
                              >
                                {sub.title}
                              </Link>
                            )
                          )}
                        </div>
                      </details>
                    ) : (
                      <Link
                        to={item.link}
                        className="mobile-nav-link"
                        onClick={() => setMobileOpen(false)}
                      >
                        {item.title}
                      </Link>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Drawer footer */}
              <div className="mobile-drawer-footer">
                {isLoggedIn ? (
                  <Link
                    to="/dashboard"
                    className="mobile-login-link"
                    onClick={() => setMobileOpen(false)}
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="mobile-login-link"
                    onClick={() => setMobileOpen(false)}
                  >
                    Login
                  </Link>
                )}
                {navButtons.map((btn, i) => (
                  <a
                    key={i}
                    href={btn.action || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mobile-cta"
                    onClick={() => setMobileOpen(false)}
                  >
                    {btn.buttontext}
                  </a>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

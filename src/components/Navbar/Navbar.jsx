import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import config from "../../config.js";
import { useTheme } from "../../context/ThemeContext";
import "./Navbar.css";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

const fallbackLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Academics",
    href: "#",
    dropdown: [
      { label: "Departments", href: "/departments" },
      { label: "Courses", href: "/courses" },
      { label: "Faculty", href: "/faculty" },
      { label: "Cutoffs", href: "/cutoffs" },
      { label: "Notices", href: "/notices" },
      { label: "Achievements", href: "/achievements" },
    ],
  },
  {
    label: "Placements",
    href: "#",
    dropdown: [
      { label: "Placements", href: "/placements" },
      { label: "Testimonials", href: "/testimonials" },
    ],
  },
  {
    label: "Gallery",
    href: "#",
    dropdown: [
      { label: "Photos", href: "/gallery" },
      { label: "Videos", href: "/videos" },
    ],
  },
  { label: "Contact", href: "/contact" },
  {
    label: "Admission",
    href: "#",
    dropdown: [
      { label: "Admission Form", href: "/admission" },
      { label: "Student Portal", href: "/student-login" },
    ],
  },
];

const linkVariants = {
  hidden: { opacity: 0, y: -8 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.3 },
  }),
};

const dropdownVariants = {
  hidden: { opacity: 0, y: 6, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    y: 6,
    scale: 0.97,
    transition: { duration: 0.15 },
  },
};

const dropdownItemVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.04, duration: 0.2 },
  }),
};

const mobileItemVariants = {
  hidden: { opacity: 0, x: 30 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.06, duration: 0.3, ease: [0.16, 1, 0.3, 1] },
  }),
};

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const [navData, setNavData] = useState(null);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  useEffect(() => {
    const fetchNav = async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/Navbars?populate=*`
        );
        if (res.data?.length) setNavData(res.data[0]);
      } catch (_) {}
    };
    fetchNav();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [location]);

  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("jwt"));
  const navigate = useNavigate();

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

  const [deptList, setDeptList] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/departments?populate=*`
        );
        if (res.data?.length) {
          setDeptList(
            res.data.map((d) => ({
              id: d.documentId || d.id,
              name: d.deptName || "",
            }))
          );
        }
      } catch (_) {}
    })();
  }, []);

  const collegeName = navData?.collegeName || "";
  const logoUrl = navData?.logo?.url
    ? `${config.BASE_URL}${navData.logo.url}`
    : null;
  const buttonText = navData?.navabrButton || "";
  const facultyChild = { label: "Faculty", href: "/faculty" };
  const cutoffsChild = { label: "Cutoffs", href: "/cutoffs" };
  const noticesChild = { label: "Notices", href: "/notices" };
  const achievementsChild = { label: "Achievements", href: "/achievements" };
  const placementsDropdown = {
    label: "Placements",
    href: "#",
    dropdown: [
      { label: "Placements", href: "/placements" },
      { label: "Testimonials", href: "/testimonials" },
    ],
  };

  const navLinks = navData?.navItems?.items?.length
    ? navData.navItems.items.map((item) => {
        const mapped = item.children
          ? {
              label: item.label,
              href: "#",
              dropdown: item.children.map((child) => ({
                label: child.label,
                href: child.url || "#",
              })),
            }
          : { label: item.label, href: item.url || "/" };
        if (
          item.children &&
          /academic/i.test(item.label)
        ) {
          mapped.dropdown.push(facultyChild);
          mapped.dropdown.push(cutoffsChild);
          mapped.dropdown.push(noticesChild);
          mapped.dropdown.push(achievementsChild);
        }
        if (/gallery/i.test(item.label)) {
          mapped.href = "#";
          mapped.dropdown = [
            { label: "Photos", href: "/gallery" },
            { label: "Videos", href: "/videos" },
          ];
        }
        return mapped;
      })
    : [];

  if (navLinks.length > 0) {
    navLinks.push(placementsDropdown);
    navLinks.push({
      label: "Admission",
      href: "#",
      dropdown: [
        { label: "Admission Form", href: "/admission" },
        { label: "Student Portal", href: "/student-login" },
      ],
    });
  }

  const allLinks = (navLinks.length > 0 ? navLinks : fallbackLinks).map(
    (link) => {
      // Replace flat Departments child with a nested sub-dropdown
      if (link.dropdown && link.dropdown.some((d) => /departments/i.test(d.label))) {
        const others = link.dropdown.filter((d) => !/departments/i.test(d.label));
        const deptSub = deptList.length > 0
          ? [
              { label: "All Departments", href: "/departments" },
              ...deptList.map((d) => ({
                label: d.name,
                href: `/department/${d.id}`,
              })),
            ]
          : [{ label: "Departments", href: "/departments" }];
        return {
          ...link,
          dropdown: [
            ...others,
            { label: "Department", href: "#", dropdown: deptSub },
          ],
        };
      }
      // Also handle a standalone Departments link
      if (!link.dropdown && /departments/i.test(link.label)) {
        const deptSub = deptList.length > 0
          ? [
              { label: "All Departments", href: "/departments" },
              ...deptList.map((d) => ({
                label: d.name,
                href: `/department/${d.id}`,
              })),
            ]
          : [link];
        return { label: "Department", href: "#", dropdown: deptSub };
      }
      return link;
    }
  );

  const resolvedLinks = allLinks;

  const isActive = (href) => {
    if (href === "/") return location.pathname === "/";
    if (href === "/admission") return location.pathname === "/admission" || location.pathname === "/student-login";
    return location.pathname.startsWith(href);
  };

  return (
    <>
      <nav className={`navbar-premium ${scrolled ? "is-scrolled" : ""}`}>
        <div className="nav-inner">
          <Link to="/" className="nav-brand">
            <div className="nav-logo">
              {logoUrl ? (
                <img src={logoUrl} alt="College" className="nav-logo-img" />
              ) : (
                <span className="nav-logo-initial">{collegeName?.charAt(0) || "C"}</span>
              )}
            </div>
          </Link>

          <div className="nav-links">
            {resolvedLinks.map((link, i) => (
              <motion.div
                key={link.label}
                className="nav-link-wrap"
                custom={i}
                variants={linkVariants}
                initial="hidden"
                animate="visible"
                onMouseEnter={() => link.dropdown && setOpenDropdown(link.label)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                {link.dropdown ? (
                  <button className="nav-link nav-link--drop">
                    {link.label}
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                ) : (
                  <Link
                    to={link.href}
                    className={`nav-link ${isActive(link.href) ? "is-active" : ""}`}
                  >
                    {link.label}
                    {isActive(link.href) && (
                      <motion.span
                        className="nav-link-indicator"
                        layoutId="navIndicator"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </Link>
                )}

                <AnimatePresence>
                  {link.dropdown && openDropdown === link.label && (
                    <motion.div
                      className="nav-dropdown"
                      variants={dropdownVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      {link.dropdown.map((item, j) => (
                        <motion.div
                          key={item.label}
                          className="nav-dropdown-item-wrap"
                          custom={j}
                          variants={dropdownItemVariants}
                          initial="hidden"
                          animate="visible"
                        >
                          {item.dropdown ? (
                            <>
                              <span className="nav-dropdown-item nav-dropdown-item--parent">
                                {item.label}
                                <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="9 6 15 12 9 18" />
                                </svg>
                              </span>
                              <div className="nav-sub-dropdown">
                                {item.dropdown.map((sub) => (
                                  <Link
                                    key={sub.label}
                                    to={sub.href}
                                    className="nav-dropdown-item"
                                  >
                                    {sub.label}
                                  </Link>
                                ))}
                              </div>
                            </>
                          ) : (
                            <Link to={item.href} className="nav-dropdown-item">
                              {item.label}
                            </Link>
                          )}
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>

          <div className="nav-actions">
            <button className="nav-icon-btn" aria-label="Search">
              <SearchIcon />
            </button>

            <button className="nav-icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>

            {buttonText && (
              <Link to="/contact" className="nav-cta">
                {buttonText}
              </Link>
            )}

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
              className={`nav-hamburger ${open ? "is-open" : ""}`}
              onClick={() => setOpen(!open)}
              aria-label="Menu"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="mobile-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              className="mobile-drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 35 }}
            >
              <div className="mobile-drawer-header">
                <span className="mobile-drawer-title">Menu</span>
                <button className="mobile-drawer-close" onClick={() => setOpen(false)}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <div className="mobile-drawer-body">
                {resolvedLinks.map((link, i) => (
                  <motion.div
                    key={link.label}
                    custom={i}
                    variants={mobileItemVariants}
                    initial="hidden"
                    animate="visible"
                    className="mobile-nav-item"
                  >
                    {link.dropdown ? (
                      <details className="mobile-nav-details">
                        <summary className="mobile-nav-summary">
                          {link.label}
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </summary>
                        <div className="mobile-sub">
                          {link.dropdown.map((item) =>
                            item.dropdown ? (
                              <details key={item.label} className="mobile-nav-details mobile-sub-details">
                                <summary className="mobile-nav-summary mobile-sub-summary">
                                  {item.label}
                                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <polyline points="6 9 12 15 18 9" />
                                  </svg>
                                </summary>
                                <div className="mobile-sub mobile-sub--nested">
                                  {item.dropdown.map((sub) => (
                                    <Link
                                      key={sub.label}
                                      to={sub.href}
                                      className="mobile-sub-link"
                                      onClick={() => setOpen(false)}
                                    >
                                      {sub.label}
                                    </Link>
                                  ))}
                                </div>
                              </details>
                            ) : (
                              <Link
                                key={item.label}
                                to={item.href}
                                className="mobile-sub-link"
                                onClick={() => setOpen(false)}
                              >
                                {item.label}
                              </Link>
                            )
                          )}
                        </div>
                      </details>
                    ) : (
                      <Link to={link.href} className="mobile-nav-link" onClick={() => setOpen(false)}>
                        {link.label}
                      </Link>
                    )}
                  </motion.div>
                ))}
              </div>

              {buttonText && (
                <div className="mobile-drawer-footer">
                  {isLoggedIn ? (
                    <Link to="/dashboard" className="mobile-login-link" onClick={() => setOpen(false)}>
                      Dashboard
                    </Link>
                  ) : (
                    <Link to="/login" className="mobile-login-link" onClick={() => setOpen(false)}>
                      Login
                    </Link>
                  )}
                  <Link to="/contact" className="mobile-cta" onClick={() => setOpen(false)}>
                    {buttonText}
                  </Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

import { useEffect, useState } from "react";
import axios from "axios";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaTwitter,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaClock,
} from "react-icons/fa";
import config from "../../config.js";
import "./Footer.css";
import { Link } from "react-router-dom";
const socialIconMap = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  youtube: FaYoutube,
  twitter: FaTwitter,
};
export default function Footer() {
  const [data, setData] = useState(null);
  const year = new Date().getFullYear();
  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(`${config.BASE_URL}/api/contact`);
        const d = res.data;
        if (!d) return;
        setData(d);
      } catch (_) {}
    })();
  }, []);
  return (
    <footer className="footer-section" id="contact">
<div className="footer-grid">
  {/* =========================
      Brand
  ========================= */}
  <div className="footer-col footer-brand-col">
    {data?.collegeName && (
      <h4 className="footer-college-name">
        {data.collegeName}
      </h4>
    )}
    {data?.socialLinks?.links?.length > 0 && (
      <div className="footer-social">
        {data.socialLinks.links.map((link, i) => {
          const Icon =
            socialIconMap[link.icon?.toLowerCase()] || null;
          return (
            <a
              key={i}
              href={link.url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-icon"
              aria-label={link.platform}
            >
              {Icon && <Icon />}
            </a>
          );
        })}
      </div>
    )}
  </div>
  {/* =========================
      Quick Links
  ========================= */}
  <div className="footer-col">
    <h4 className="footer-heading">
      Quick Links
    </h4>
    <ul className="footer-links">
      <li>
        <Link to="/">
          Home
        </Link>
      </li>
      <li>
        <Link to="/about">
          About Us
        </Link>
      </li>
      <li>
        <Link to="/courses">
          Courses
        </Link>
      </li>
      <li>
        <Link to="/gallery">
          Gallery
        </Link>
      </li>
      <li>
        <Link to="/notices">
          Notices
        </Link>
      </li>
      <li>
        <Link to="/achievements">
          Achievements
        </Link>
      </li>
      <li>
        <Link to="/placements">
          Placements
        </Link>
      </li>
      <li>
        <Link to="/testimonials">
          Testimonials
        </Link>
      </li>
      <li>
        <Link to="/contact">
          Contact
        </Link>
      </li>
    </ul>
  </div>
  {/* =========================
      Contact
  ========================= */}
  <div className="footer-col">
    <h4 className="footer-heading">
      Contact
    </h4>
    <ul className="footer-contact">
      {data?.address && (
        <li className="footer-contact-item">
          <FaMapMarkerAlt />
          <span style={{ whiteSpace: "pre-line" }}>
            {data.address}
          </span>
        </li>
      )}
      {data?.phone && (
        <li className="footer-contact-item">
          <FaPhoneAlt />
          <span>
            {data.phone}
          </span>
        </li>
      )}
      {data?.email && (
        <li className="footer-contact-item">
          <FaEnvelope />
          <span>
            {data.email}
          </span>
        </li>
      )}
      {data?.officeHours && (
        <li className="footer-contact-item">
          <FaClock />
          <span>
            {data.officeHours}
          </span>
        </li>
      )}
    </ul>
  </div>
</div>
<div className="footer-bottom">
  <p>
    &copy; {year} {data?.collegeName || "College"}.
    All rights reserved.
  </p>
</div>
    </footer>
  );
}

import { useEffect, useState } from "react";
import axios from "axios";
import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaChevronRight,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaTwitter,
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
  const [socialLinks, setSocialLinks] = useState([]);
  const year = new Date().getFullYear();

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/footer?populate=*`
        );
        setData(res.data);
      } catch (_) {}
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await axios.get(`${config.BASE_URL}/api/contact`);
        const links = res?.data?.socialLinks?.links;
        if (links?.length) setSocialLinks(links);
      } catch (_) {}
    })();
  }, []);

  const contact = data?.contact?.[0];
  const bgUrl = data?.Img?.url
    ? data.Img.url.startsWith("http")
      ? data.Img.url
      : `${config.BASE_URL}${data.Img.url}`
    : null;

  const phoneNumbers = contact?.contactNumbers
    ? contact.contactNumbers.split("\n").filter(Boolean)
    : [];

  return (
    <>
    <footer
      className="footer-section"
      id="contact"
      style={bgUrl ? { "--footer-bg": `url(${bgUrl})` } : {}}
    >
      <div className="footer-bg" />
      <div className="footer-overlay" />

      <div className="container">
        <div className="footer-grid">
          {data?.CollegeName && (
            <div className="footer-col footer-brand-col">
              <h4 className="footer-college-name">{data.CollegeName}</h4>
            </div>
          )}

          {data?.AboutLinks?.length > 0 && (
            <div className="footer-col">
              <h4 className="footer-heading">About</h4>
              <ul className="footer-links">
                {data.AboutLinks.map((item) => (
                  <li key={item.id}>
                    <Link to={item.link}>
                      <FaChevronRight className="footer-link-icon" />
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data?.usefulLinks?.length > 0 && (
            <div className="footer-col">
              <h4 className="footer-heading">Quick Links</h4>
              <ul className="footer-links">
                {data.usefulLinks.map((item) => (
                  <li key={item.id}>
                    <Link to={item.link}>
                      <FaChevronRight className="footer-link-icon" />
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {contact && (
            <div className="footer-col">
              <h4 className="footer-heading">Contact</h4>
              <ul className="footer-contact">
                {contact.Address && (
                  <li>
                    <FaMapMarkerAlt className="footer-contact-icon" />
                    <span>{contact.Address}</span>
                  </li>
                )}
                {contact.email && (
                  <li>
                    <FaEnvelope className="footer-contact-icon" />
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </li>
                )}
                {phoneNumbers.length > 0 && (
                  <li>
                    <FaPhoneAlt className="footer-contact-icon" />
                    <span>
                      {phoneNumbers.map((ph, i) => (
                        <span key={i}>
                          <a href={`tel:${ph.trim()}`}>{ph.trim()}</a>
                          {i < phoneNumbers.length - 1 && <br />}
                        </span>
                      ))}
                    </span>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

    </footer>
      <div className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-inner">
            <p className="footer-copyright">
              &copy; {year} {data?.CollegeName || "KIT College of Engineering"}
            </p>
            {socialLinks.length > 0 && (
              <div className="footer-bottom-right">
                {socialLinks.map((link, i) => {
                  const Icon = socialIconMap[link.icon?.toLowerCase()];
                  if (!Icon) return null;
                  return (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-social-icon"
                      aria-label={link.platform || link.icon}
                    >
                      <Icon />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

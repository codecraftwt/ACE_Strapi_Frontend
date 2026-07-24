import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

export default function IQACResourceCards({
  onBestPractices,
  onAQAR,
  minutesHref,
  expanded,
}) {
  const resources = [
    {
      id: "best-practices",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M9 15l2 2 4-4" />
        </svg>
      ),
      title: "Best Practices",
      description: "Explore institutional best practices and quality improvement initiatives.",
      action: "View Documents",
    },
    {
      id: "aqar",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
        </svg>
      ),
      title: "AQAR Records",
      description: "Annual Quality Assurance Reports and institutional performance records.",
      action: "View Records",
    },
    {
      id: "minutes",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
      title: "Minutes of IQAC Meetings",
      description: "Official minutes and proceedings from IQAC committee meetings.",
      action: "Open PDF",
    },
  ];

  return (
    <div className="iq-res-col">
      <motion.div
        className="iq-section-label"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease }}
      >
        <span>IQAC Resources</span>
      </motion.div>

      <div className="iq-res-stack">
        {resources.map((res, i) => {
          const isActive = expanded === res.id;
          const isLink = res.id === "minutes" && minutesHref;

          const handleClick = () => {
            if (res.id === "best-practices") onBestPractices();
            else if (res.id === "aqar") onAQAR();
          };

          if (isLink) {
            return (
              <motion.a
                key={res.id}
                className={`iq-res-card iq-glass ${isActive ? "iq-res-card-active" : ""}`}
                href={minutesHref}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1, ease }}
                whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.3, ease } }}
              >
                <div className="iq-res-icon">{res.icon}</div>
                <div className="iq-res-info">
                  <h4 className="iq-res-title">{res.title}</h4>
                  <p className="iq-res-desc">{res.description}</p>
                </div>
                <div className="iq-res-action">
                  <span>{res.action}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </div>
              </motion.a>
            );
          }

          return (
            <motion.div
              key={res.id}
              className={`iq-res-card iq-glass ${isActive ? "iq-res-card-active" : ""}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1, ease }}
              whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.3, ease } }}
              onClick={handleClick}
            >
              <div className="iq-res-icon">{res.icon}</div>
              <div className="iq-res-info">
                <h4 className="iq-res-title">{res.title}</h4>
                <p className="iq-res-desc">{res.description}</p>
              </div>
              <div className="iq-res-action">
                <span>{res.action}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

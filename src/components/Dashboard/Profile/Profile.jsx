import {
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineBuildingLibrary,
  HiOutlineAcademicCap,
  HiOutlineBriefcase,
  HiOutlineCalendarDays,
  HiOutlineMapPin,
  HiOutlineIdentification,
} from "react-icons/hi2";
import config from "../../../config";
import "./Profile.css";

export default function Profile({ faculty }) {
  if (!faculty) {
    return <p style={{ color: "var(--fd-text-secondary)" }}>No profile data.</p>;
  }

  const photoUrl = faculty.Profile_photo?.[0]?.url
    ? `${config.BASE_URL}${faculty.Profile_photo[0].url}`
    : null;

  const rows = [
    { icon: HiOutlineEnvelope, label: "Email", value: faculty.Email || faculty.users_permissions_user?.email || "—" },
    { icon: HiOutlinePhone, label: "Phone", value: faculty.Phone || "—" },
    { icon: HiOutlineBuildingLibrary, label: "Department", value: faculty.department?.deptName || "—" },
    { icon: HiOutlineAcademicCap, label: "Qualification", value: faculty.qualification || "—" },
    { icon: HiOutlineBriefcase, label: "Designation", value: faculty.designation || "—" },
    { icon: HiOutlineCalendarDays, label: "Experience", value: faculty.Exprience ? `${faculty.Exprience} years` : "—" },
    { icon: HiOutlineCalendarDays, label: "Joining Date", value: faculty.Joining_date || "—" },
    { icon: HiOutlineMapPin, label: "Address", value: faculty.Address || "—" },
  ];

  return (
    <div className="fd-profile-page">
      <h2>My Profile</h2>
      <div className="fd-profile-card-full">
        <div className="fd-profile-card-header">
          <div className="fd-profile-card-avatar">
            {photoUrl ? (
              <img src={photoUrl} alt={faculty.Name} />
            ) : (
              <span>{faculty.Name?.charAt(0) || "F"}</span>
            )}
          </div>
          <div className="fd-profile-card-header-info">
            <h3>{faculty.Name || "Faculty"}</h3>
            <span className="badge">{faculty.designation || "Faculty"}</span>
          </div>
        </div>
        <div className="fd-profile-card-body">
          {rows.map((row) => {
            const Icon = row.icon;
            return (
              <div className="fd-profile-row" key={row.label}>
                <Icon />
                <span className="fd-profile-row-label">{row.label}</span>
                <span className="fd-profile-row-value">{row.value}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

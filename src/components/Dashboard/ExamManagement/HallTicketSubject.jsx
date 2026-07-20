import {
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineBuildingOffice2,
  HiOutlineClipboardDocument,
} from "react-icons/hi2";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function HallTicketSubject({
  subject,
  schedule,
  onChange,
  disabled,
  index = 0,
}) {
  const handleChange = (field, value) => {
    const updated = { ...schedule, [field]: value };
    if (field === "examDate" && value) {
      const date = new Date(value + "T00:00:00");
      updated.ExamDay = DAY_NAMES[date.getDay()];
    }
    onChange(updated);
  };

  return (
    <div className="hts-row">
      <div className="hts-subject-info">
        <span className="hts-subject-num">{index + 1}</span>
        <span className="hts-subject-name">{subject.subjectName}</span>
        <span className="hts-subject-code">{subject.SubjectCode}</span>
      </div>

      <div className="hts-fields">
        <div className="hts-field">
          <label>
            <HiOutlineCalendarDays size={14} />
            Date
          </label>
          <input
            type="date"
            value={schedule.examDate || ""}
            onChange={(e) => handleChange("examDate", e.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="hts-field">
          <label>
            <HiOutlineClock size={14} />
            Time
          </label>
          <input
            type="time"
            value={schedule.ExamTime || ""}
            onChange={(e) => handleChange("ExamTime", e.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="hts-field">
          <label>
            <HiOutlineBuildingOffice2 size={14} />
            Room
          </label>
          <input
            type="text"
            placeholder="e.g. Hall A-101"
            value={schedule.ExamRoom || ""}
            onChange={(e) => handleChange("ExamRoom", e.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="hts-field">
          <label>
            <HiOutlineClipboardDocument size={14} />
            Day
          </label>
          <input
            type="text"
            placeholder="e.g. Monday"
            value={schedule.ExamDay || ""}
            onChange={(e) => handleChange("ExamDay", e.target.value)}
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}

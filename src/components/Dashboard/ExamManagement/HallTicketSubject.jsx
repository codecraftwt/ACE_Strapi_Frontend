import {
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineBuildingOffice2,
  HiOutlineClipboardDocument,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
} from "react-icons/hi2";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function calcProgress(schedule) {
  let done = 0;
  const fields = ["examDate", "ExamTime", "ExamRoom", "ExamDay"];
  fields.forEach((f) => {
    if (schedule[f]?.trim()) done++;
  });
  return Math.round((done / fields.length) * 100);
}

export default function HallTicketSubject({
  subject,
  schedule,
  onChange,
  disabled,
  index = 0,
}) {
  const progress = calcProgress(schedule);
  const isComplete = progress === 100;

  const handleChange = (field, value) => {
    const updated = { ...schedule, [field]: value };
    if (field === "examDate" && value) {
      const date = new Date(value + "T00:00:00");
      updated.ExamDay = DAY_NAMES[date.getDay()];
    }
    onChange(updated);
  };

  return (
    <div className={`hts-card ${isComplete ? "hts-card-done" : ""}`}>
      <div className="hts-card-head">
        <div className="hts-card-info">
          <span className="hts-card-num">{index + 1}</span>
          <div className="hts-card-text">
            <span className="hts-card-name">{subject.subjectName}</span>
            <span className="hts-card-code">{subject.SubjectCode}</span>
          </div>
        </div>
        <div className="hts-card-progress">
          <div className="hts-progress-bar">
            <div className="hts-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className={`hts-progress-text ${isComplete ? "hts-progress-done" : ""}`}>
            {isComplete ? (
              <><HiOutlineCheckCircle size={12} /> Complete</>
            ) : (
              <><HiOutlineExclamationCircle size={12} /> {progress}%</>
            )}
          </span>
        </div>
      </div>

      <div className="hts-card-fields">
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

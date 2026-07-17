import { useState, useEffect } from "react";
import { api } from "../../../services/attendanceApi";
import "./StudentAttendance.css";

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];
const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function daysInMonth(month, year) {
  return new Date(year, month + 1, 0).getDate();
}

function toDateKey(dateStr) {
  return dateStr ? dateStr.split("T")[0] : dateStr;
}

function getStudentDayStatus(studentDocId, dayRecords) {
  if (!dayRecords || dayRecords.length === 0) return "not-taken";
  if (dayRecords.some((r) => r.isAllPresent === true)) return "present";
  const absent = dayRecords.find(
    (r) => r.ispresent === false && r.students_admission?.documentId === studentDocId
  );
  return absent ? "absent" : "present";
}

function buildMonthCalendar(studentDocId, year, month, recordsByDate) {
  const total = daysInMonth(year, month);
  const firstDow = new Date(year, month, 1).getDay();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const cells = [];

  for (let i = 0; i < firstDow; i++) {
    cells.push({ day: 0, status: "empty" });
  }

  for (let d = 1; d <= total; d++) {
    const dt = new Date(year, month, d);
    const dow = dt.getDay();
    const isSunday = dow === 0;

    if (isSunday) {
      cells.push({ day: d, status: "holiday", dayName: DAY_NAMES[dow] });
      continue;
    }
    if (dt > today) {
      cells.push({ day: d, status: "future", dayName: DAY_NAMES[dow] });
      continue;
    }

    const m = String(month + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    const dateKey = `${year}-${m}-${dd}`;
    const dayRecords = recordsByDate[dateKey] || [];
    const status = getStudentDayStatus(studentDocId, dayRecords);
    cells.push({ day: d, status, dayName: DAY_NAMES[dow] });
  }
  return cells;
}

function computeSubjectStats(studentDocId, recordsByDate, year, month) {
  const total = daysInMonth(year, month);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let working = 0;
  let present = 0;
  let absent = 0;
  let holidays = 0;

  for (let d = 1; d <= total; d++) {
    const dt = new Date(year, month, d);
    if (dt.getDay() === 0) { holidays++; continue; }
    if (dt > today) continue;

    const m = String(month + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    const dateKey = `${year}-${m}-${dd}`;
    const dayRecords = recordsByDate[dateKey] || [];
    const status = getStudentDayStatus(studentDocId, dayRecords);
    if (status === "not-taken") continue;
    working++;
    if (status === "present") present++;
    else if (status === "absent") absent++;
  }
  return { working, present, absent, holidays };
}

export default function StudentAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [popupSubject, setPopupSubject] = useState(null);
  const [popupMonthIdx, setPopupMonthIdx] = useState(0);

  const student = JSON.parse(localStorage.getItem("student") || "{}");
  const studentDocId = student.documentId || student.id;

  useEffect(() => {
    loadAttendance();
  }, []);

  const loadAttendance = async () => {
    setLoading(true);
    try {
      const res = await api.getStudentAttendance(studentDocId);
      setRecords(res?.data || []);
    } catch {
      console.error("Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  const recordsByDate = (() => {
    const map = {};
    records.forEach((rec) => {
      const dateKey = toDateKey(rec.date);
      if (!dateKey) return;
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(rec);
    });
    return map;
  })();

  const subjectsMap = (() => {
    const subMap = {};
    records.forEach((rec) => {
      const subId = rec.subject?.documentId || "unknown";
      if (!subMap[subId]) {
        subMap[subId] = {
          id: subId,
          name: rec.subject?.subjectName || "Unknown Subject",
          code: rec.subject?.SubjectCode || "",
          type: rec.subject?.Type || "",
          subjectRecords: {},
        };
      }
      if (!rec.date) return;
      const dateKey = toDateKey(rec.date);
      if (!subMap[subId].subjectRecords[dateKey]) {
        subMap[subId].subjectRecords[dateKey] = [];
      }
      subMap[subId].subjectRecords[dateKey].push(rec);
    });

    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();

    return Object.values(subMap).map((sub) => {
      const stats = computeSubjectStats(studentDocId, sub.subjectRecords, curYear, curMonth);

      const monthStats = {};
      const allMonthKeys = new Set(Object.keys(sub.subjectRecords));
      allMonthKeys.add(`${curYear}-${curMonth}`);

      allMonthKeys.forEach((key) => {
        const [y, m] = key.split("-").map(Number);
        const mStats = computeSubjectStats(studentDocId, sub.subjectRecords, y, m);
        monthStats[key] = { year: y, month: m, ...mStats };
      });

      const pct = stats.working > 0 ? Math.round((stats.present / stats.working) * 100) : 0;

      return {
        id: sub.id,
        name: sub.name,
        code: sub.code,
        type: sub.type,
        recordsByDate: sub.subjectRecords,
        present: stats.present,
        total: stats.working,
        pct,
        monthStats,
      };
    });
  })();

  const overallPct = (() => {
    if (subjectsMap.length === 0) return 0;
    const sum = subjectsMap.reduce((acc, s) => acc + s.pct, 0);
    return Math.round(sum / subjectsMap.length);
  })();

  const getPercentClass = (pct) => {
    if (pct >= 85) return "good";
    if (pct >= 70) return "warning";
    return "danger";
  };

  const openSubjectPopup = (sub) => {
    setPopupSubject(sub);
    const now = new Date();
    const curKey = `${now.getFullYear()}-${now.getMonth()}`;
    const idx = sortedPopupMonthsFor(sub).findIndex((m) => `${m.year}-${m.month}` === curKey);
    setPopupMonthIdx(idx >= 0 ? idx : 0);
  };

  const sortedPopupMonthsFor = (sub) => sub
    ? Object.values(sub.monthStats).sort((a, b) => b.year - a.year || b.month - a.month)
    : [];

  const sortedPopupMonths = sortedPopupMonthsFor(popupSubject);
  const currentPopupMonth = sortedPopupMonths[popupMonthIdx] || null;

  if (loading) {
    return (
      <div className="student-attendance">
        <div className="att-loading">
          <div className="att-spinner"></div>
          <p>Loading attendance data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="student-attendance">
      <div className="att-page-header">
        <h2>My Attendance</h2>
        <p>View your attendance across all subjects</p>
      </div>

      <div className="att-overall-row">
        <span className="att-overall-label">Overall Attendance</span>
        <div className="att-overall-right">
          <div className={`att-overall-pct-badge ${getPercentClass(overallPct)}`}>{overallPct}%</div>
        </div>
      </div>

      {subjectsMap.length === 0 ? (
        <div className="att-empty">
          <p>No attendance records found</p>
        </div>
      ) : (
        <div className="att-subject-grid">
          {subjectsMap.map((sub) => (
            <div key={sub.id} className="att-subject-card" onClick={() => openSubjectPopup(sub)}>
              <div className="att-card-top">
                <div className="att-card-subject">
                  <h3>{sub.name}</h3>
                  <span className="att-card-code">{sub.code} &mdash; {sub.type}</span>
                </div>
                <div className={`att-card-pct-circle ${getPercentClass(sub.pct)}`}>
                  <span>{sub.pct}%</span>
                </div>
              </div>
              <div className="att-card-bar">
                <div className={`att-card-bar-fill ${getPercentClass(sub.pct)}`} style={{ width: `${sub.pct}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {popupSubject && (
        <div className="att-popup-overlay" onClick={() => setPopupSubject(null)}>
          <div className="att-popup" onClick={(e) => e.stopPropagation()}>
            <div className="att-popup-header">
              <div>
                <h2>{popupSubject.name}</h2>
                <span className="att-popup-code">{popupSubject.code} &mdash; {popupSubject.type}</span>
              </div>
              <div className="att-popup-header-right">
                <div className={`att-overall-pct-badge ${getPercentClass(popupSubject.pct)}`}>{popupSubject.pct}%</div>
                <button className="att-popup-close" onClick={() => setPopupSubject(null)}>&times;</button>
              </div>
            </div>

            <div className="att-legend">
              <span className="att-legend-item"><span className="att-legend-dot present"></span> Present</span>
              <span className="att-legend-item"><span className="att-legend-dot absent"></span> Absent</span>
              <span className="att-legend-item"><span className="att-legend-dot not-taken"></span> Not Taken</span>
              <span className="att-legend-item"><span className="att-legend-dot holiday"></span> Holiday</span>
              <span className="att-legend-item"><span className="att-legend-dot future"></span> Future</span>
            </div>

            <div className="att-popup-months">
              {currentPopupMonth && (() => {
                const m = currentPopupMonth;
                const pct = m.working > 0 ? Math.round((m.present / m.working) * 100) : 0;
                const calCells = buildMonthCalendar(studentDocId, m.year, m.month, popupSubject.recordsByDate);

                return (
                  <div className="att-month-section">
                    <div className="att-month-nav">
                      <button
                        className="att-nav-btn"
                        disabled={popupMonthIdx >= sortedPopupMonths.length - 1}
                        onClick={() => setPopupMonthIdx((i) => i + 1)}
                      >
                        &#8249;
                      </button>
                      <div className="att-month-header">
                        <div className="att-month-left">
                          <span className="att-month-name">{MONTH_NAMES[m.month]} {m.year}</span>
                          <div className="att-month-stats-row">
                            <span className="att-stat-pill working">Working: {m.working}</span>
                            <span className="att-stat-pill present">Present: {m.present}</span>
                            <span className="att-stat-pill absent">Absent: {m.absent}</span>
                            <span className="att-stat-pill holiday">Holidays: {m.holidays}</span>
                          </div>
                        </div>
                        <div className="att-month-right">
                          <span className={`att-month-pct ${getPercentClass(pct)}`}>{pct}%</span>
                        </div>
                      </div>
                      <button
                        className="att-nav-btn"
                        disabled={popupMonthIdx <= 0}
                        onClick={() => setPopupMonthIdx((i) => i - 1)}
                      >
                        &#8250;
                      </button>
                    </div>
                    <div className={`att-month-bar ${getPercentClass(pct)}`} style={{ "--bar-w": `${pct}%` }}></div>
                    <div className="att-calendar">
                      <div className="att-cal-header">
                        {DAY_NAMES.map((d) => (
                          <div key={d} className={`att-cal-dow ${d === "Sun" ? "sun" : ""}`}>{d}</div>
                        ))}
                      </div>
                      <div className="att-cal-grid">
                        {calCells.map((cell, i) => {
                          if (cell.day === 0) {
                            return <div key={`empty-${i}`} className="att-cal-cell empty"></div>;
                          }
                          return (
                            <div key={cell.day} className={`att-cal-cell ${cell.status}`}>
                              <span className="att-cal-day">{cell.day}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

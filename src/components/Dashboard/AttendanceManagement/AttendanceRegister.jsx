import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { api } from "../../../services/attendanceApi";
import "./AttendanceRegister.css";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];
const DAYS_IN_WEEK = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function daysInMonth(month, year) {
  return new Date(year, month + 1, 0).getDate();
}

function dateStr(year, month, day) {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function formatFullDate(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
}

function toDateKey(dateStr) {
  return dateStr ? dateStr.split("T")[0] : dateStr;
}

function getDayStatus(dayRecords) {
  if (!dayRecords || dayRecords.length === 0) return "not-taken";
  if (dayRecords.some((r) => r.isAllPresent === true)) return "all-present";
  return "taken-with-absences";
}

function getStudentStatus(studentDocId, dayRecords) {
  if (!dayRecords || dayRecords.length === 0) return "not-taken";
  if (dayRecords.some((r) => r.isAllPresent === true)) return "present";
  const absent = dayRecords.find(
    (r) => r.ispresent === false && r.students_admission?.documentId === studentDocId
  );
  return absent ? "absent" : "present";
}

function getAttendanceDisplay(status) {
  switch (status) {
    case "present":
      return { text: "\u2713", className: "attendance-present", title: "Present" };
    case "absent":
      return { text: "\u2715", className: "attendance-absent", title: "Absent" };
    case "not-taken":
      return { text: "\u2014", className: "attendance-not-taken", title: "Attendance Not Taken" };
    case "holiday":
      return { text: "H", className: "attendance-holiday", title: "Holiday" };
    default:
      return { text: "\u2014", className: "attendance-not-taken", title: "Attendance Not Taken" };
  }
}

export default function AttendanceRegister() {
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedSubjectData, setSelectedSubjectData] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendanceByDate, setAttendanceByDate] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [studentFilter, setStudentFilter] = useState("");
  const [totalDays, setTotalDays] = useState(0);
  const [dayList, setDayList] = useState([]);

  const [selectedDate, setSelectedDate] = useState("");
  const [absentStudentIds, setAbsentStudentIds] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [drawerStudent, setDrawerStudent] = useState(null);

  const faculty = JSON.parse(localStorage.getItem("faculty") || "{}");

  useEffect(() => {
    loadFacultySubjects();
  }, []);

  useEffect(() => {
    const count = daysInMonth(selectedMonth, selectedYear);
    setTotalDays(count);
    const list = [];
    for (let d = 1; d <= count; d++) {
      const dt = new Date(selectedYear, selectedMonth, d);
      const dow = dt.getDay();
      const ds = dateStr(selectedYear, selectedMonth, d);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      list.push({
        day: d,
        dateStr: ds,
        dayName: DAYS_IN_WEEK[dow],
        isSunday: dow === 0,
        isPast: dt <= now,
        isFuture: dt > now,
      });
    }
    setDayList(list);
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    if (selectedSubject) loadSubjectData();
    else {
      setStudents([]);
      setAttendanceRecords([]);
      setAttendanceByDate({});
      setSelectedDate("");
    }
  }, [selectedSubject, selectedMonth, selectedYear]);

  useEffect(() => {
    const dayRecords = attendanceByDate[selectedDate] || [];
    const absentIds = dayRecords
      .filter((r) => r.ispresent === false && r.students_admission?.documentId)
      .map((r) => r.students_admission.documentId);
    setAbsentStudentIds(absentIds);
    setHasUnsavedChanges(false);
  }, [selectedDate, attendanceByDate]);

  const loadFacultySubjects = async () => {
    setLoadingSubjects(true);
    try {
      const res = await api.getFacultySubjects(faculty.documentId);
      const facultyData = res?.data?.[0];
      if (facultyData?.subjects) setSubjects(facultyData.subjects);
    } catch {
      toast.error("Failed to load subjects");
    } finally {
      setLoadingSubjects(false);
    }
  };

  const loadSubjectData = useCallback(async () => {
    setLoading(true);
    setSelectedDate("");
    try {
      const subject = subjects.find((s) => s.documentId === selectedSubject);
      if (!subject) return;
      setSelectedSubjectData(subject);

      const semester = subject.semester;
      const deptKey = subject.department?.documentId || faculty.accessDepartmentKey;
      const startDate = dateStr(selectedYear, selectedMonth, 1);
      const endDate = dateStr(selectedYear, selectedMonth, daysInMonth(selectedMonth, selectedYear));

      const [studentsRes, attendanceRes] = await Promise.all([
        api.getStudentsBySemesterDeptCourse(semester, deptKey),
        api.getAttendanceForSubject(selectedSubject, startDate, endDate),
      ]);

      setStudents(studentsRes?.data || []);
      const records = attendanceRes?.data || [];
      setAttendanceRecords(records);

      const byDate = {};
      records.forEach((rec) => {
        const dateKey = toDateKey(rec.date);
        if (!dateKey) return;
        if (!byDate[dateKey]) byDate[dateKey] = [];
        byDate[dateKey].push(rec);
      });
      setAttendanceByDate(byDate);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load attendance data");
    } finally {
      setLoading(false);
    }
  }, [selectedSubject, selectedMonth, selectedYear, subjects, faculty.accessDepartmentKey]);

  const fetchMonthlyAttendance = useCallback(async () => {
    if (!selectedSubject) return;
    const startDate = dateStr(selectedYear, selectedMonth, 1);
    const endDate = dateStr(selectedYear, selectedMonth, daysInMonth(selectedMonth, selectedYear));
    try {
      const attendanceRes = await api.getAttendanceForSubject(selectedSubject, startDate, endDate);
      const records = attendanceRes?.data || [];
      setAttendanceRecords(records);
      const byDate = {};
      records.forEach((rec) => {
        const dateKey = toDateKey(rec.date);
        if (!dateKey) return;
        if (!byDate[dateKey]) byDate[dateKey] = [];
        byDate[dateKey].push(rec);
      });
      setAttendanceByDate(byDate);
    } catch {
      toast.error("Failed to refresh attendance");
    }
  }, [selectedSubject, selectedMonth, selectedYear]);

  const openDayEditor = (day) => {
    const dt = new Date(selectedYear, selectedMonth, day);
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);
    if (dt > todayMidnight) {
      toast.error("Cannot mark attendance for future dates");
      return;
    }
    if (dt.getDay() === 0) {
      toast.error("Sunday is a holiday");
      return;
    }
    setSelectedDate(dateStr(selectedYear, selectedMonth, day));
    setStudentFilter("");
  };

  const toggleStudentAttendance = (studentDocId) => {
    setAbsentStudentIds((prev) => {
      if (prev.includes(studentDocId)) {
        return prev.filter((id) => id !== studentDocId);
      }
      return [...prev, studentDocId];
    });
    setHasUnsavedChanges(true);
  };

  const markAllPresent = () => {
    setAbsentStudentIds([]);
    setHasUnsavedChanges(true);
  };

  const markAllAbsent = () => {
    setAbsentStudentIds(students.map((s) => s.documentId));
    setHasUnsavedChanges(true);
  };

  const handleSaveAttendance = async () => {
    if (!selectedSubject || !selectedDate) {
      toast.error("Please select a subject and date.");
      return;
    }
    try {
      setIsSaving(true);

      const existingRecords = attendanceByDate[selectedDate] || [];
      const existingDocIds = existingRecords
        .filter((r) => r.documentId)
        .map((r) => r.documentId);

      if (existingDocIds.length > 0) {
        const deleteResult = await api.bulkDeleteAttendance(existingDocIds);
        if (deleteResult.error) {
          toast.error(deleteResult.error.message || "Failed to delete existing attendance");
          return;
        }
      }

      if (absentStudentIds.length === 0) {
        const createResult = await api.createAttendance({
          date: selectedDate,
          subject: selectedSubject,
          ispresent: true,
          isAllPresent: true,
        });
        if (createResult.error) {
          toast.error(createResult.error.message || "Failed to save attendance");
          return;
        }
        toast.success("Attendance saved. All students are present.");
      } else {
        const records = absentStudentIds.map((studentDocId) => ({
          studentDocumentId: studentDocId,
          subjectDocumentId: selectedSubject,
          date: selectedDate,
          ispresent: false,
          isAllPresent: false,
        }));
        const createResult = await api.bulkCreateAttendance(records);
        if (createResult.error) {
          toast.error(createResult.error.message || "Failed to save attendance");
          return;
        }
        toast.success(`Attendance saved with ${absentStudentIds.length} absent student(s).`);
      }

      await fetchMonthlyAttendance();
      setHasUnsavedChanges(false);
    } catch (error) {
      toast.error(error?.message || "Unable to save attendance.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    if (hasUnsavedChanges && !window.confirm("Discard unsaved changes?")) return;
    const dayRecords = attendanceByDate[selectedDate] || [];
    const absentIds = dayRecords
      .filter((r) => r.ispresent === false && r.students_admission?.documentId)
      .map((r) => r.students_admission.documentId);
    setAbsentStudentIds(absentIds);
    setHasUnsavedChanges(false);
  };

  const getStudentSummary = (studentDocId) => {
    let presentCount = 0;
    let absentCount = 0;
    let totalConducted = 0;

    dayList.forEach(({ dateStr: ds, isSunday, isFuture }) => {
      if (isSunday || isFuture) return;
      const dayRecords = attendanceByDate[ds] || [];
      const status = getDayStatus(dayRecords);
      if (status === "not-taken") return;

      totalConducted++;
      const studentStatus = getStudentStatus(studentDocId, dayRecords);
      if (studentStatus === "present") presentCount++;
      else absentCount++;
    });

    const percentage = totalConducted > 0
      ? Math.round((presentCount / totalConducted) * 10000) / 100
      : 0;

    return { presentCount, absentCount, totalConducted, percentage };
  };

  const getDayPresentCount = (dayDateStr) => {
    const dayRecords = attendanceByDate[dayDateStr] || [];
    const status = getDayStatus(dayRecords);
    if (status === "not-taken") return null;
    let count = 0;
    students.forEach((s) => {
      if (getStudentStatus(s.documentId, dayRecords) === "present") count++;
    });
    return count;
  };

  const getStatusClass = (pct) => {
    if (pct >= 85) return "status-good";
    if (pct >= 70) return "status-warning";
    return "status-danger";
  };

  const downloadPDF = () => {
    if (!selectedSubject || students.length === 0) return;

    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const subjectName = selectedSubjectData?.subjectName || "Subject";
    const subjectCode = selectedSubjectData?.SubjectCode || "";
    const monthName = MONTHS[selectedMonth];

    const headerBg = [30, 58, 95];
    const accentLine = [37, 99, 235];

    doc.setDrawColor(...accentLine);
    doc.setLineWidth(0.8);
    doc.line(10, 10, pageW - 10, 10);

    doc.setFillColor(...headerBg);
    doc.rect(10, 11, pageW - 20, 14, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont(undefined, "bold");
    doc.text(`Attendance Register`, 14, 19.5);
    doc.setFontSize(9);
    doc.setFont(undefined, "normal");
    doc.text(`${subjectName} (${subjectCode})  |  ${monthName} ${selectedYear}`, pageW - 14, 19.5, { align: "right" });

    doc.setDrawColor(...accentLine);
    doc.setLineWidth(0.4);
    doc.line(10, 25, pageW - 10, 25);

    const totalStudents = students.length;
    const workingDays = dayList.filter((d) => !d.isSunday && !d.isFuture);
    const header = ["#", "Student Name", ...workingDays.map((d) => String(d.day)), "P", "%"];

    let totalPresentAll = 0;
    let totalAbsentAll = 0;
    let totalConductedAll = 0;

    const body = students.map((student, idx) => {
      const summary = getStudentSummary(student.documentId);
      totalPresentAll += summary.presentCount;
      totalAbsentAll += summary.absentCount;
      totalConductedAll += summary.totalConducted;

      const cells = workingDays.map(({ day, dateStr: ds }) => {
        const dayRecords = attendanceByDate[ds] || [];
        const dayStatus = getDayStatus(dayRecords);
        if (dayStatus === "not-taken") return "-";
        const status = getStudentStatus(student.documentId, dayRecords);
        return status === "present" ? "P" : "A";
      });
      return [String(idx + 1), student.fullName, ...cells, String(summary.presentCount), `${summary.percentage}%`];
    });

    autoTable(doc, {
      startY: 28,
      head: [header],
      body,
      theme: "grid",
      styles: {
        fontSize: 5.5,
        cellPadding: 1.8,
        halign: "center",
        valign: "middle",
        lineWidth: 0.3,
        lineColor: [180, 190, 205],
        textColor: [30, 41, 59],
      },
      headStyles: {
        fillColor: headerBg,
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 5.5,
        lineWidth: 0.4,
        lineColor: [20, 40, 70],
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 9, halign: "center", fontStyle: "bold", textColor: [100, 116, 139] },
        1: { cellWidth: 42, halign: "left", fontStyle: "bold", textColor: [15, 23, 42] },
      },
      didParseCell: (data) => {
        if (data.section === "body") {
          const colIdx = data.column.index;
          const val = data.cell.raw;

          if (colIdx >= 2 && colIdx < header.length - 2) {
            if (val === "P") {
              data.cell.styles.textColor = [22, 163, 74];
              data.cell.styles.fontStyle = "bold";
              data.cell.styles.fillColor = [220, 252, 231];
            } else if (val === "A") {
              data.cell.styles.textColor = [185, 28, 28];
              data.cell.styles.fontStyle = "bold";
              data.cell.styles.fillColor = [254, 226, 226];
            } else if (val === "-") {
              data.cell.styles.textColor = [148, 163, 184];
              data.cell.styles.fillColor = [241, 245, 249];
            }
          }

          if (colIdx === header.length - 2) {
            data.cell.styles.fontStyle = "bold";
            data.cell.styles.textColor = [22, 163, 74];
          }

          if (colIdx === header.length - 1) {
            data.cell.styles.fontStyle = "bold";
            const pctNum = parseInt(val, 10);
            if (pctNum >= 85) data.cell.styles.textColor = [22, 163, 74];
            else if (pctNum >= 70) data.cell.styles.textColor = [217, 119, 6];
            else data.cell.styles.textColor = [220, 38, 38];
          }
        }
      },
      didDrawPage: (data) => {
        doc.setDrawColor(200, 210, 225);
        doc.setLineWidth(0.2);
      },
    });

    const tableBottom = doc.lastAutoTable.finalY + 4;

    doc.setDrawColor(...accentLine);
    doc.setLineWidth(0.3);
    doc.line(10, tableBottom, pageW - 10, tableBottom);

    const footerY = tableBottom + 4;
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(10, footerY, pageW - 20, 12, 1.5, 1.5, "F");

    doc.setFontSize(7);
    doc.setFont(undefined, "bold");
    doc.setTextColor(30, 58, 95);

    const col1 = 14;
    const col2 = 70;
    const col3 = 126;
    const col4 = 182;
    const fy = footerY + 5;

    doc.text("Total Students:", col1, fy);
    doc.setFont(undefined, "normal");
    doc.setTextColor(51, 65, 85);
    doc.text(String(totalStudents), col1 + 24, fy);

    doc.setFont(undefined, "bold");
    doc.setTextColor(30, 58, 95);
    doc.text("Conducted Days:", col2, fy);
    doc.setFont(undefined, "normal");
    doc.setTextColor(51, 65, 85);
    doc.text(String(totalConductedAll > 0 ? Math.round(totalConductedAll / totalStudents) : 0), col2 + 28, fy);

    doc.setFont(undefined, "bold");
    doc.setTextColor(30, 58, 95);
    doc.text("Total Present:", col3, fy);
    doc.setFont(undefined, "normal");
    doc.setTextColor(22, 163, 74);
    doc.text(String(totalPresentAll), col3 + 22, fy);

    doc.setFont(undefined, "bold");
    doc.setTextColor(30, 58, 95);
    doc.text("Total Absent:", col4, fy);
    doc.setFont(undefined, "normal");
    doc.setTextColor(220, 38, 38);
    doc.text(String(totalAbsentAll), col4 + 18, fy);

    doc.setDrawColor(180, 190, 205);
    doc.setLineWidth(0.15);
    doc.line(10, pageH - 14, pageW - 10, pageH - 14);

    doc.setFontSize(6);
    doc.setTextColor(148, 163, 184);
    doc.setFont(undefined, "normal");
    doc.text("Generated by Attendance Management System", 14, pageH - 10);
    doc.text(`${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`, pageW - 14, pageH - 10, { align: "right" });

    const filename = `Attendance_${subjectCode || subjectName}_${monthName}_${selectedYear}.pdf`;
    doc.save(filename);
    toast.success("PDF downloaded");
  };

  const filteredStudents = students.filter((s) =>
    s.fullName?.toLowerCase().includes(studentFilter.toLowerCase())
  );

  const years = Array.from({ length: 5 }, (_, i) => today.getFullYear() - 2 + i);

  const selectedDayRecords = selectedDate ? (attendanceByDate[selectedDate] || []) : [];
  const selectedDayStatus = getDayStatus(selectedDayRecords);
  const presentCount = selectedDate
    ? filteredStudents.filter((s) => getStudentStatus(s.documentId, selectedDayRecords) === "present").length
    : 0;
  const absentCount = absentStudentIds.length;

  /* ── Monthly stats ── */
  const workingDaysList = dayList.filter((d) => !d.isSunday && !d.isFuture);
  const daysTaken = workingDaysList.filter((d) => {
    const dayRecords = attendanceByDate[d.dateStr] || [];
    return getDayStatus(dayRecords) !== "not-taken";
  }).length;
  const totalAbsents = students.reduce((sum, s) => sum + getStudentSummary(s.documentId).absentCount, 0);
  const avgAttendance = students.length > 0 && daysTaken > 0
    ? Math.round(
        students.reduce((sum, s) => sum + getStudentSummary(s.documentId).percentage, 0) / students.length
      )
    : 0;

  /* ════════════════════════════════════════════
     DAILY EDITOR VIEW
     ════════════════════════════════════════════ */
  if (selectedDate) {
    return (
      <div className="attendance-register ar-daily-view">
        <div className="ar-page-header">
          <button
            className="ar-back-btn"
            onClick={() => {
              if (hasUnsavedChanges && !window.confirm("Discard unsaved changes?")) return;
              setSelectedDate("");
              setHasUnsavedChanges(false);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
            Back to Monthly View
          </button>
          <div className="ar-header-content">
            <div className="ar-header-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
            </div>
            <div className="ar-header-text">
              <h2>{formatFullDate(selectedDate)}</h2>
              <p>{selectedSubjectData?.subjectName}</p>
            </div>
            <div className="ar-header-badges">
              {selectedDayStatus === "not-taken" && (
                <span className="ar-badge ar-badge-neutral">Not Taken</span>
              )}
              {selectedDayStatus === "all-present" && (
                <span className="ar-badge ar-badge-success">All Present</span>
              )}
              {selectedDayStatus === "taken-with-absences" && (
                <span className="ar-badge ar-badge-danger">{absentCount} Absent</span>
              )}
            </div>
          </div>
        </div>

        <div className="ar-day-stats">
          <div className="ar-stat-card ar-stat-present">
            <div className="ar-stat-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            </div>
            <div className="ar-stat-info">
              <span className="ar-stat-value">{presentCount}</span>
              <span className="ar-stat-label">Present</span>
            </div>
          </div>
          <div className="ar-stat-card ar-stat-absent">
            <div className="ar-stat-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>
            </div>
            <div className="ar-stat-info">
              <span className="ar-stat-value">{absentCount}</span>
              <span className="ar-stat-label">Absent</span>
            </div>
          </div>
          <div className="ar-stat-card ar-stat-total">
            <div className="ar-stat-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div className="ar-stat-info">
              <span className="ar-stat-value">{students.length}</span>
              <span className="ar-stat-label">Total</span>
            </div>
          </div>
        </div>

        <div className="ar-actions-bar">
          <div className="ar-actions-left">
            <button className="ar-btn ar-btn-success" onClick={markAllPresent}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
              Mark All Present
            </button>
            <button className="ar-btn ar-btn-danger" onClick={markAllAbsent}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>
              Mark All Absent
            </button>
            {hasUnsavedChanges && (
              <button className="ar-btn ar-btn-ghost" onClick={handleDiscard}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                Discard
              </button>
            )}
          </div>
          <button
            className="ar-btn ar-btn-primary ar-btn-save"
            onClick={handleSaveAttendance}
            disabled={isSaving || !hasUnsavedChanges}
          >
            {isSaving ? (
              <><span className="ar-btn-spinner"></span> Saving...</>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                Save Attendance
              </>
            )}
          </button>
        </div>

        <div className="ar-search-bar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
          <input
            type="text"
            placeholder="Search students by name..."
            value={studentFilter}
            onChange={(e) => setStudentFilter(e.target.value)}
          />
        </div>

        <div className="day-student-list ar-student-list">
          <div className="dsl-header ar-list-header">
            <span className="dsl-col-num">#</span>
            <span className="dsl-col-name">Student Name</span>
            <span className="dsl-col-action">Status</span>
          </div>
          {filteredStudents.map((student, idx) => {
            const isAbsent = absentStudentIds.includes(student.documentId);
            return (
              <div
                key={student.documentId}
                className={`dsl-row ar-student-row ${isAbsent ? "row-absent" : "row-present"}`}
                onClick={() => toggleStudentAttendance(student.documentId)}
              >
                <span className="dsl-col-num">{idx + 1}</span>
                <span className="dsl-col-name ar-student-name-cell">
                  <span className="ar-student-avatar">{student.fullName?.charAt(0)?.toUpperCase()}</span>
                  <span className="ar-student-info">
                    <span className="ar-student-fullname">{student.fullName}</span>
                    <span className="dsl-roll">{student.applicationID}</span>
                  </span>
                </span>
                <span className={`dsl-col-action ar-toggle ${isAbsent ? "off" : "on"}`}>
                  <span className="ar-toggle-dot"></span>
                  {isAbsent ? "Absent" : "Present"}
                </span>
              </div>
            );
          })}
          {filteredStudents.length === 0 && (
            <div className="ar-empty-state">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
              <p>No students found</p>
              <span>Try adjusting your search</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ════════════════════════════════════════════
     MONTHLY VIEW
     ════════════════════════════════════════════ */
  return (
    <div className="attendance-register ar-monthly-view">
      {/* ── Premium Hero Card ── */}
      <div className="ar-hero-card">
        <div className="ar-hero-left">
          <div className="ar-hero-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 10 3 12 0v-5"/></svg>
          </div>
          <div className="ar-hero-text">
            <div className="ar-kicker">
              <span className="ar-kicker-line"></span>
              Dashboard / Attendance
            </div>
            <h2>Attendance Management</h2>
            <p>Track and manage student attendance records, mark daily attendance, and generate reports.</p>
          </div>
        </div>
        <div className="ar-hero-actions">
          {faculty.fullName && (
            <span className="ar-meta-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              {faculty.fullName}
            </span>
          )}
          <span className="ar-meta-badge ar-meta-year">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
            AY {selectedYear}-{(selectedYear + 1).toString().slice(-2)}
          </span>
        </div>
      </div>

      {/* ── Filter Card ── */}
      <div className="ar-card ar-filter-card">
        <div className="ar-card-header">
          <div className="ar-card-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
            Attendance Selection
          </div>
        </div>
        <div className="ar-card-body">
          <div className="ar-filter-grid">
            <div className="filter-group">
              <label>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
                Subject
              </label>
              <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} disabled={loadingSubjects}>
                <option value="">{loadingSubjects ? "Loading..." : "Select Subject"}</option>
                {subjects.map((s) => (
                  <option key={s.documentId} value={s.documentId}>
                    {s.subjectName} ({s.SubjectCode}) &mdash; {s.semester}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                Month
              </label>
              <select value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))}>
                {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
              </select>
            </div>
            <div className="filter-group">
              <label>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                Year
              </label>
              <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ── Subject Info Card ── */}
      {selectedSubjectData && (
        <div className="ar-card ar-subject-card">
          <div className="ar-subject-layout">
            <div className="ar-subject-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <div className="ar-subject-details">
              <h3>{selectedSubjectData.subjectName}</h3>
              <div className="ar-subject-tags">
                <span className="ar-tag ar-tag-code">{selectedSubjectData.SubjectCode}</span>
                <span className="ar-tag ar-tag-type">{selectedSubjectData.Type}</span>
                <span className="ar-tag ar-tag-semester">Semester {selectedSubjectData.semester}</span>
                {selectedSubjectData.department?.departmentName && (
                  <span className="ar-tag ar-tag-dept">{selectedSubjectData.department.departmentName}</span>
                )}
              </div>
            </div>
            <button className="ar-btn ar-btn-pdf" onClick={() => setShowPdfPreview(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              Download Report
            </button>
          </div>
        </div>
      )}

      {/* ── Content ── */}
      {selectedSubject && (
        <>
          {loading ? (
            <div className="ar-skeleton">
              <div className="ar-skeleton-header"></div>
              <div className="ar-skeleton-stats">
                <div className="ar-skeleton-card"></div>
                <div className="ar-skeleton-card"></div>
                <div className="ar-skeleton-card"></div>
                <div className="ar-skeleton-card"></div>
              </div>
              <div className="ar-skeleton-grid">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="ar-skeleton-row"></div>
                ))}
              </div>
            </div>
          ) : students.length === 0 ? (
            <div className="ar-empty-state ar-empty-main">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>
              <h3>No Students Found</h3>
              <p>No students are enrolled for this subject's semester. Please check the subject configuration.</p>
            </div>
          ) : (
            <>
              {/* ── Monthly Stats ── */}
                <div className="ar-monthly-stats">
                  <div className="ar-stat-card ar-stat-total">
                    <div className="ar-stat-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    </div>
                    <div className="ar-stat-info">
                      <span className="ar-stat-value">{students.length}</span>
                      <span className="ar-stat-label">Total Students</span>
                      <span className="ar-stat-trend neutral">Enrolled this semester</span>
                    </div>
                  </div>
                  <div className="ar-stat-card ar-stat-info-card">
                    <div className="ar-stat-icon ar-icon-blue">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                    </div>
                    <div className="ar-stat-info">
                      <span className="ar-stat-value">{daysTaken}</span>
                      <span className="ar-stat-label">Classes Conducted</span>
                      <span className="ar-stat-trend neutral">out of {workingDaysList.length} working days</span>
                    </div>
                  </div>
                  <div className="ar-stat-card ar-stat-present">
                    <div className="ar-stat-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                    </div>
                    <div className="ar-stat-info">
                      <span className="ar-stat-value">{avgAttendance}%</span>
                      <span className="ar-stat-label">Average Attendance</span>
                      <span className={`ar-stat-trend ${avgAttendance >= 75 ? "up" : "down"}`}>
                        {avgAttendance >= 75 ? "\u2191 Above threshold" : "\u2193 Below threshold"}
                      </span>
                    </div>
                  </div>
                  <div className="ar-stat-card ar-stat-absent">
                    <div className="ar-stat-icon ar-icon-red">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>
                    </div>
                    <div className="ar-stat-info">
                      <span className="ar-stat-value">{totalAbsents}</span>
                      <span className="ar-stat-label">Total Absences</span>
                      <span className="ar-stat-trend down">{students.length > 0 ? `${(totalAbsents / (students.length * daysTaken || 1) * 100).toFixed(1)}% absence rate` : "\u2014"}</span>
                    </div>
                  </div>
                </div>

              {/* ── Attendance Grid ── */}
              <div className="ar-card ar-grid-card">
                <div className="attendance-grid-wrapper">
                  <div className="attendance-grid">
                    <div className="grid-header">
                      <div className="sticky-col header-cell col-serial">#</div>
                      <div className="sticky-col header-cell col-name">Student Name</div>
                      {dayList.map(({ day, dayName, dateStr: ds, isSunday, isPast, isFuture }) => {
                        const dayRecords = attendanceByDate[ds] || [];
                        const dayStatus = getDayStatus(dayRecords);
                        const presentCount = dayStatus !== "not-taken"
                          ? students.filter((s) => getStudentStatus(s.documentId, dayRecords) === "present").length
                          : null;
                        return (
                          <div
                            key={day}
                            className={`day-col header-cell ${isSunday ? "sunday" : ""} ${!isSunday && isPast ? "clickable" : ""} ${isFuture ? "future" : ""} ${dayStatus === "all-present" ? "all-present-col" : ""} ${dayStatus === "taken-with-absences" ? "has-absent-col" : ""}`}
                            onClick={() => isPast && !isSunday && openDayEditor(day)}
                            title={isSunday ? "Holiday" : isFuture ? "Future date" : dayStatus === "not-taken" ? "Click to mark attendance" : `Click to edit`}
                          >
                            <span className="day-number">{day}</span>
                            <span className="day-name">{isSunday ? "H" : dayName}</span>
                            {!isSunday && !isFuture && (
                              <span className={`day-count ${dayStatus === "all-present" ? "count-all-present" : ""} ${dayStatus === "taken-with-absences" ? "count-has-absent" : ""}`}>
                                {dayStatus === "not-taken" ? "\u2014" : `${presentCount}/${students.length}`}
                              </span>
                            )}
                          </div>
                        );
                      })}
                      <div className="sticky-col header-cell col-present">P</div>
                      <div className="sticky-col header-cell col-percent">%</div>
                    </div>

                    <div className="grid-body">
                      {filteredStudents.map((student, idx) => {
                        const summary = getStudentSummary(student.documentId);
                        return (
                          <div key={student.documentId} className="grid-row">
                            <div className="sticky-col row-num col-serial">{idx + 1}</div>
                            <div className="sticky-col name-col student-name col-name am-name-clickable" title={student.fullName} onClick={() => setDrawerStudent(student)}>
                              {student.fullName}
                              <span className="roll-no">{student.applicationID}</span>
                            </div>
                            {dayList.map(({ day, dateStr: ds, isSunday, isPast, isFuture }) => {
                              if (isSunday) {
                                const display = getAttendanceDisplay("holiday");
                                return (
                                  <div key={day} className={`day-col cell ${display.className}`} title={display.title}>
                                    {display.text}
                                  </div>
                                );
                              }
                              const dayRecords = attendanceByDate[ds] || [];
                              const dayStatus = getDayStatus(dayRecords);
                              if (isFuture) {
                                return <div key={day} className="day-col cell future"></div>;
                              }
                              if (dayStatus === "not-taken") {
                                const display = getAttendanceDisplay("not-taken");
                                return (
                                  <div key={day} className={`day-col cell ${display.className}`} title={display.title}>
                                    {display.text}
                                  </div>
                                );
                              }
                              const studentStatus = getStudentStatus(student.documentId, dayRecords);
                              const display = getAttendanceDisplay(studentStatus);
                              return (
                                <div key={day} className={`day-col cell ${display.className}`} title={display.title}>
                                  {display.text}
                                </div>
                              );
                            })}
                            <div className="sticky-col col-present present-count">{summary.presentCount}</div>
                            <div className={`sticky-col col-percent percent-col ${getStatusClass(summary.percentage)}`}>{summary.percentage}%</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="grid-legend">
                  <span className="legend-item"><span className="legend-dot present"></span> Present</span>
                  <span className="legend-item"><span className="legend-dot absent"></span> Absent</span>
                  <span className="legend-item"><span className="legend-dot not-taken"></span> Not Taken</span>
                  <span className="legend-item"><span className="legend-dot holiday"></span> Holiday</span>
                  <span className="legend-item"><span className="legend-dot future"></span> Upcoming</span>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* ── Empty state: no subject ── */}
      {!selectedSubject && !loadingSubjects && (
        <div className="ar-empty-state ar-empty-main">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 10 3 12 0v-5"/></svg>
          <h3>No Attendance Data Available</h3>
          <p>Select a subject from the dropdown above to start managing attendance</p>
        </div>
      )}

      {/* ── Subject loading skeleton ── */}
      {!selectedSubject && loadingSubjects && (
        <div className="ar-skeleton">
          <div className="ar-skeleton-header"></div>
          <div className="ar-skeleton-stats">
            <div className="ar-skeleton-card"></div>
            <div className="ar-skeleton-card"></div>
            <div className="ar-skeleton-card"></div>
            <div className="ar-skeleton-card"></div>
          </div>
        </div>
      )}

      {/* ── Student Detail Drawer ── */}
      {drawerStudent && (
        <div className="am-drawer-overlay" onClick={() => setDrawerStudent(null)}>
          <div className="am-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="am-drawer-header">
              <h3>Attendance Summary</h3>
              <button className="am-drawer-close" onClick={() => setDrawerStudent(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
              </button>
            </div>
            <div className="am-drawer-body">
              <p className="am-drawer-student-name">{drawerStudent.fullName}</p>
              <div className="am-drawer-row">
                <div className="am-drawer-field">
                  <label>Application ID</label>
                  <p>{drawerStudent.applicationID || "\u2014"}</p>
                </div>
                <div className="am-drawer-field">
                  <label>Roll No</label>
                  <p>{drawerStudent.rollNo || "\u2014"}</p>
                </div>
              </div>
              {(() => {
                const summary = getStudentSummary(drawerStudent.documentId);
                const cls = summary.percentage >= 85 ? "pct-good" : summary.percentage >= 70 ? "pct-warning" : "pct-danger";
                const barCls = summary.percentage >= 85 ? "bar-good" : summary.percentage >= 70 ? "bar-warning" : "bar-danger";
                return (
                  <>
                    <div className="am-drawer-row">
                      <div className="am-drawer-field">
                        <label>Classes Conducted</label>
                        <p>{summary.totalConducted}</p>
                      </div>
                      <div className="am-drawer-field">
                        <label>Attendance</label>
                        <p className={`am-drawer-pct ${cls}`}>{summary.percentage}%</p>
                      </div>
                    </div>
                    <div className="am-drawer-row">
                      <div className="am-drawer-field">
                        <label>Present</label>
                        <p style={{color: "#16A34A"}}>{summary.presentCount}</p>
                      </div>
                      <div className="am-drawer-field">
                        <label>Absent</label>
                        <p style={{color: "#DC2626"}}>{summary.absentCount}</p>
                      </div>
                    </div>
                    <div className="am-drawer-field">
                      <label>Attendance Trend</label>
                      <div className="am-drawer-bar">
                        <div className={`am-drawer-bar-fill ${barCls}`} style={{width: `${summary.percentage}%`}}></div>
                      </div>
                    </div>
                  </>
                );
              })()}
              <div className="am-drawer-field">
                <label>Daily Record</label>
              </div>
              {dayList.filter((d) => !d.isSunday && !d.isFuture).map(({ day, dateStr: ds, dayName }) => {
                const dayRecords = attendanceByDate[ds] || [];
                const dayStatus = getDayStatus(dayRecords);
                if (dayStatus === "not-taken") return null;
                const status = getStudentStatus(drawerStudent.documentId, dayRecords);
                return (
                  <div key={ds} className={`am-drawer-att-row ${status}`}>
                    <span className="day-label">{day}</span>
                    <span className="day-date">{dayName}, {formatFullDate(ds)}</span>
                    <span className="day-status">{status === "present" ? "Present" : "Absent"}</span>
                  </div>
                );
              })}
            </div>
            <div className="am-drawer-footer">
              <button className="ar-btn ar-btn-secondary" onClick={() => setDrawerStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ── PDF Preview Modal ── */}
      {showPdfPreview && (
        <div className="pdf-preview-overlay" onClick={() => setShowPdfPreview(false)}>
          <div className="pdf-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pdf-preview-header">
              <div className="pdf-header-left">
                <div className="pdf-header-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                </div>
                <div>
                  <h2>Attendance Report</h2>
                  <span className="pdf-preview-sub">
                    {selectedSubjectData?.subjectName} ({selectedSubjectData?.SubjectCode}) &mdash; {MONTHS[selectedMonth]} {selectedYear}
                  </span>
                </div>
              </div>
              <div className="pdf-preview-actions">
                <button className="ar-btn ar-btn-pdf" onClick={() => { downloadPDF(); setShowPdfPreview(false); }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  Download PDF
                </button>
                <button className="pdf-preview-close" onClick={() => setShowPdfPreview(false)}>&times;</button>
              </div>
            </div>

            <div className="pdf-preview-body">
              <table className="pdf-preview-table">
                <thead>
                  <tr>
                    <th className="pdf-th-num">#</th>
                    <th className="pdf-th-name">Student Name</th>
                    {dayList.filter((d) => !d.isSunday && !d.isFuture).map(({ day, dayName, isSunday }) => (
                      <th key={day} className="pdf-th-day">{day}</th>
                    ))}
                    <th className="pdf-th-stat">P</th>
                    <th className="pdf-th-stat">%</th>
                  </tr>
                  <tr className="pdf-sub-header">
                    <td></td>
                    <td></td>
                    {dayList.filter((d) => !d.isSunday && !d.isFuture).map(({ day, dayName, isSunday }) => (
                      <td key={day} className="pdf-sub-day">{dayName}</td>
                    ))}
                    <td></td>
                    <td></td>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, idx) => {
                    const summary = getStudentSummary(student.documentId);
                    const workingDays = dayList.filter((d) => !d.isSunday && !d.isFuture);
                    return (
                      <tr key={student.documentId} className={idx % 2 === 0 ? "pdf-row-even" : "pdf-row-odd"}>
                        <td className="pdf-td-num">{idx + 1}</td>
                        <td className="pdf-td-name">{student.fullName}</td>
                        {workingDays.map(({ day, dateStr: ds }) => {
                          const dayRecords = attendanceByDate[ds] || [];
                          const dayStatus = getDayStatus(dayRecords);
                          let cellClass = "pdf-cell";
                          let val = "\u2014";
                          if (dayStatus === "not-taken") {
                            cellClass += " pdf-cell-na";
                          } else {
                            const status = getStudentStatus(student.documentId, dayRecords);
                            if (status === "present") {
                              cellClass += " pdf-cell-present";
                              val = "P";
                            } else {
                              cellClass += " pdf-cell-absent";
                              val = "A";
                            }
                          }
                          return <td key={day} className={cellClass}>{val}</td>;
                        })}
                        <td className="pdf-td-present">{summary.presentCount}</td>
                        <td className={`pdf-td-pct ${getStatusClass(summary.percentage)}`}>{summary.percentage}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

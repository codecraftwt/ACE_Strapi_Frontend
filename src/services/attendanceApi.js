import config from "../config";

const BASE_URL = config.BASE_URL;

const authHeaders = () => {
  const jwt = localStorage.getItem("jwt");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  return { Authorization: `Bearer ${user?.jwt || jwt}` };
};

const jsonHeaders = () => ({
  "Content-Type": "application/json",
  ...authHeaders(),
});

export const api = {
  getFacultySubjects: async (facultyDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/faculties?filters[documentId][$eq]=${facultyDocId}&populate[subjects][populate][department]=true&populate[subjects][populate][course]=true`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getStudentsBySemesterDeptCourse: async (semester, deptKey) => {
    const params = new URLSearchParams();
    params.append("filters[Semester][$eq]", semester);
    if (deptKey) params.append("filters[accessDepartmentKey][$eq]", deptKey);
    params.append("populate[department]", "true");
    params.append("populate[course]", "true");
    const res = await fetch(`${BASE_URL}/api/students-admissions?${params}&pagination[page]=1&pagination[pageSize]=99999`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  getAttendanceForSubject: async (subjectDocId, startDate, endDate) => {
    const res = await fetch(
      `${BASE_URL}/api/attendances?filters[subject][documentId][$eq]=${subjectDocId}&filters[date][$gte]=${startDate}&filters[date][$lte]=${endDate}&populate[students_admission]=true&populate[subject]=true&pagination[page]=1&pagination[pageSize]=99999`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  createAttendance: async (data) => {
    const res = await fetch(`${BASE_URL}/api/attendances`, {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ data }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  bulkCreateAttendance: async (records) => {
    const res = await fetch(`${BASE_URL}/api/attendances/bulk`, {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: records }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  bulkDeleteAttendance: async (documentIds) => {
    const res = await fetch(`${BASE_URL}/api/attendances/bulk-delete`, {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: documentIds }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  getStudentAttendance: async (studentDocumentId) => {
    const res = await fetch(
      `${BASE_URL}/api/attendances?populate[subject]=true&populate[students_admission]=true&pagination[page]=1&pagination[pageSize]=99999&sort=date:asc`,
      { headers: authHeaders() }
    );
    return res.json();
  },
};

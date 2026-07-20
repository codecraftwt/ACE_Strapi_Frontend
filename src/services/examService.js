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

export const examApi = {
  getExams: async () => {
    const res = await fetch(
      `${BASE_URL}/api/exams?populate=*`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getExamsByType: async (examType) => {
    const res = await fetch(
      `${BASE_URL}/api/exams?filters[examTiype][$eq]=${encodeURIComponent(examType)}&populate=*&pagination[pageSize]=9999`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getExamById: async (id) => {
    const res = await fetch(
      `${BASE_URL}/api/exams/${id}?populate=*`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  createExam: async (data) => {
    const res = await fetch(`${BASE_URL}/api/exams`, {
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

  updateExam: async (documentId, data) => {
    const res = await fetch(`${BASE_URL}/api/exams/${documentId}`, {
      method: "PUT",
      headers: jsonHeaders(),
      body: JSON.stringify({ data }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  deleteExam: async (documentId) => {
    const res = await fetch(`${BASE_URL}/api/exams/${documentId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => null);
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return { success: true };
  },

  publishExam: async (documentId) => {
    const res = await fetch(`${BASE_URL}/api/exams/${documentId}`, {
      method: "PUT",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: { Examstatus: "Published" } }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  getFacultySubjects: async (facultyDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/faculties?filters[documentId][$eq]=${facultyDocId}&populate[subjects][populate][department]=true&populate[subjects][populate][course]=true`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getFacultyCourses: async (facultyDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/faculties?filters[documentId][$eq]=${facultyDocId}&populate[subjects][populate][course]=true`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getCourses: async () => {
    const res = await fetch(
      `${BASE_URL}/api/courses?populate=*`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  updateCourseBaseFee: async (documentId, baseFeeAmount) => {
    const res = await fetch(`${BASE_URL}/api/courses/${documentId}`, {
      method: "PUT",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: { baseFeeAmount } }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  getSubjectsByCourseAndSemester: async (courseDocId, semester) => {
    const res = await fetch(
      `${BASE_URL}/api/subjects?filters[course][documentId][$eq]=${courseDocId}&filters[semester][$eq]=${encodeURIComponent(semester)}&populate=*`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getStudentsByDeptCourseSemester: async (deptDocId, semester) => {
    const params = new URLSearchParams();
    params.append("filters[department][documentId][$eq]", deptDocId);
    params.append("filters[Semester][$eq]", semester);
    params.append("populate[department]", "true");
    params.append("populate[course]", "true");
    params.append("populate[studentPhoto]", "true");
    params.append("pagination[pageSize]", "99999");
    const res = await fetch(
      `${BASE_URL}/api/students-admissions?${params.toString()}`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  bulkCreateHallTickets: async (hallTickets) => {
    const res = await fetch(`${BASE_URL}/api/hall-tickets/bulk`, {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: hallTickets }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  bulkUpdateHallTickets: async (hallTickets) => {
    const res = await fetch(`${BASE_URL}/api/hall-tickets/bulk-update`, {
      method: "PUT",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: hallTickets }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  bulkDeleteHallTickets: async (ids) => {
    const res = await fetch(`${BASE_URL}/api/hall-tickets/bulk-delete`, {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: { ids } }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  getHallTicketsByExam: async (examDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/hall-tickets?filters[exam][documentId][$eq]=${examDocId}&populate=*`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getHallTicketsByStudent: async (studentDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/hall-tickets?filters[students_admission][documentId][$eq]=${studentDocId}&populate[exam]=true&populate[students_admission]=true&pagination[pageSize]=9999`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  // ── Fee Structures ──

  getFeeStructures: async () => {
    const res = await fetch(
      `${BASE_URL}/api/fee-structures?populate[course]=true&pagination[pageSize]=9999`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getFeeStructuresByCourse: async (courseDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/fee-structures?filters[course][documentId][$eq]=${courseDocId}&populate=*&pagination[pageSize]=9999`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  createFeeStructure: async (data) => {
    const res = await fetch(`${BASE_URL}/api/fee-structures`, {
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

  updateFeeStructure: async (documentId, data) => {
    const res = await fetch(`${BASE_URL}/api/fee-structures/${documentId}`, {
      method: "PUT",
      headers: jsonHeaders(),
      body: JSON.stringify({ data }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  deleteFeeStructure: async (documentId) => {
    const res = await fetch(`${BASE_URL}/api/fee-structures/${documentId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => null);
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return { success: true };
  },

  // ── Results ──

  getResultsByExam: async (examDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/results?filters[exam][documentId][$eq]=${examDocId}&populate[student]=true&populate[course]=true&populate[department]=true&populate[exam]=true&populate[SubjectResult][populate][subject]=true&pagination[pageSize]=9999`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getResultsByStudent: async (studentDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/results?filters[student][documentId][$eq]=${studentDocId}&populate[student]=true&populate[course]=true&populate[department]=true&populate[exam]=true&populate[SubjectResult][populate][subject]=true&pagination[pageSize]=9999`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getResultsByDept: async (deptDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/results?filters[department][documentId][$eq]=${deptDocId}&populate[student]=true&populate[course]=true&populate[department]=true&populate[exam]=true&populate[SubjectResult][populate][subject]=true&pagination[pageSize]=9999`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  createResult: async (data) => {
    const res = await fetch(`${BASE_URL}/api/results`, {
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

  updateResult: async (documentId, data) => {
    const res = await fetch(`${BASE_URL}/api/results/${documentId}`, {
      method: "PUT",
      headers: jsonHeaders(),
      body: JSON.stringify({ data }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  bulkCreateResults: async (results) => {
    const res = await fetch(`${BASE_URL}/api/results/bulk`, {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: results }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  bulkUpdateResults: async (results) => {
    const res = await fetch(`${BASE_URL}/api/results/bulk-update`, {
      method: "PUT",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: results }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  releaseResult: async (documentId) => {
    const res = await fetch(`${BASE_URL}/api/results/${documentId}`, {
      method: "PUT",
      headers: jsonHeaders(),
      body: JSON.stringify({ data: { isReleased: true, approvedBy: true } }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { error: { message: json?.error?.message || `HTTP ${res.status} ${res.statusText}` } };
    }
    return json;
  },

  bulkReleaseResults: async (documentIds) => {
    const res = await fetch(`${BASE_URL}/api/results/bulk-release`, {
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

  getResultsByExamAndDept: async (examDocId, deptDocId) => {
    const params = new URLSearchParams();
    params.append("filters[exam][documentId][$eq]", examDocId);
    params.append("filters[department][documentId][$eq]", deptDocId);
    params.append("populate[student]", "true");
    params.append("populate[course]", "true");
    params.append("populate[department]", "true");
    params.append("populate[exam]", "true");
    params.append("populate[SubjectResult][populate][subject]", "true");
    params.append("pagination[pageSize]", "99999");
    const res = await fetch(
      `${BASE_URL}/api/results?${params.toString()}`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  getAllResults: async () => {
    const res = await fetch(
      `${BASE_URL}/api/results?populate[student]=true&populate[course]=true&populate[department]=true&populate[exam]=true&populate[SubjectResult][populate][subject]=true&pagination[pageSize]=99999`,
      { headers: authHeaders() }
    );
    return res.json();
  },

  // ── Fee Receipts ──

  createFeeReceipt: async (data) => {
    const res = await fetch(`${BASE_URL}/api/fee-receipts`, {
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

  getFeeReceiptsByStudent: async (studentDocId) => {
    const res = await fetch(
      `${BASE_URL}/api/fee-receipts?filters[students_admission][documentId][$eq]=${studentDocId}&sort[0]=createdAt:desc&pagination[pageSize]=9999`,
      { headers: authHeaders() }
    );
    return res.json();
  },
};


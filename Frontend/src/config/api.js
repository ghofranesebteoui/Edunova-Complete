// Configuration centralisée de l'API
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const SERVER_URL = API_BASE_URL.replace("/api", "");

export const API_ENDPOINTS = {
  // Auth
  LOGIN: `${API_BASE_URL}/auth/login`,
  REGISTER: `${API_BASE_URL}/auth/register`,
  LOGOUT: `${API_BASE_URL}/auth/logout`,

  // Profile
  PROFILE_ME: `${API_BASE_URL}/profile/me`,
  PROFILE_UPDATE: `${API_BASE_URL}/profile/me`,
  PROFILE_PASSWORD: `${API_BASE_URL}/profile/me/password`,
  PROFILE_AVATAR: `${API_BASE_URL}/profile/me/avatar`,

  // Student
  STUDENT_COURSES: `${API_BASE_URL}/student/courses`,
  STUDENT_COURSE_BY_ID: (id) => `${API_BASE_URL}/student/courses/${id}`,
  STUDENT_QUIZZES: `${API_BASE_URL}/student/quizzes`,
  STUDENT_QUIZ_BY_ID: (id) => `${API_BASE_URL}/student/quizzes/${id}`,
  STUDENT_SUBMIT_QUIZ: (id) => `${API_BASE_URL}/student/quizzes/${id}/submit`,
  STUDENT_BADGES: `${API_BASE_URL}/student/badges`,
  STUDENT_AVAILABLE_COURSES: `${API_BASE_URL}/student/courses/available`,
  STUDENT_ENROLL: (courseId) =>
    `${API_BASE_URL}/student/courses/${courseId}/enroll`,
  STUDENT_UNENROLL: (courseId) =>
    `${API_BASE_URL}/student/courses/${courseId}/enroll`,

  // Uploads
  UPLOADS: (filename) => `${SERVER_URL}/uploads/${filename}`,
  DOWNLOAD: (filename) => `${SERVER_URL}/download/${filename}`,
};

// Helper pour créer les headers avec authentification
export const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
};

// Helper pour les requêtes fetch avec authentification
export const fetchWithAuth = async (url, options = {}) => {
  const headers = {
    ...getAuthHeaders(),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Token expiré ou invalide
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Session expirée");
  }

  return response;
};

export default API_BASE_URL;

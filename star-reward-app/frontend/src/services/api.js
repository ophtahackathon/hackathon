/**
 * API-Service für alle Backend-Aufrufe
 */
import axios from 'axios';

const API_URL = '/api';

// Axios-Instanz mit Standardkonfiguration
const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Request-Interceptor: Token hinzufügen
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response-Interceptor: Fehlerbehandlung
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth-API
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  changePassword: (data) => api.post('/auth/change-password', data)
};

// Stars-API
export const starsAPI = {
  give: (data) => api.post('/stars/give', data),
  received: (params) => api.get('/stars/received', { params }),
  given: (params) => api.get('/stars/given', { params }),
  feed: (params) => api.get('/stars/feed', { params }),
  stats: () => api.get('/stars/stats')
};

// Rewards-API
export const rewardsAPI = {
  getAll: () => api.get('/rewards'),
  getById: (id) => api.get(`/rewards/${id}`),
  redeem: (rewardId) => api.post('/rewards/redeem', { rewardId }),
  myRedemptions: () => api.get('/rewards/my/redemptions'),
  greetingCards: () => api.get('/rewards/my/greeting-cards'),
  // Admin
  create: (data) => api.post('/rewards/admin/create', data),
  update: (id, data) => api.put(`/rewards/admin/${id}`, data),
  delete: (id) => api.delete(`/rewards/admin/${id}`),
  allRedemptions: (params) => api.get('/rewards/admin/redemptions', { params }),
  updateRedemptionStatus: (id, status) => api.put(`/rewards/admin/redemptions/${id}`, { status })
};

// Users-API
export const usersAPI = {
  search: (params) => api.get('/users/search', { params }),
  getProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadImage: (formData) => api.post('/users/profile/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  practices: () => api.get('/users/practices'),
  leaderboard: (params) => api.get('/users/leaderboard', { params })
};

// Admin-API
export const adminAPI = {
  dashboard: () => api.get('/admin/dashboard'),
  practiceStats: () => api.get('/admin/practices/stats'),
  users: (params) => api.get('/admin/users', { params }),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  adjustStars: (id, data) => api.put(`/admin/users/${id}/stars`, data),
  leaderboard: (params) => api.get('/admin/leaderboard', { params }),
  activity: (params) => api.get('/admin/activity', { params }),
  createPractice: (data) => api.post('/admin/practices', data)
};

// Feedback-API
export const feedbackAPI = {
  submit: (data) => api.post('/feedback', data),
  categories: () => api.get('/feedback/categories'),
  // Admin
  getAll: (params) => api.get('/feedback/admin', { params }),
  getById: (id) => api.get(`/feedback/admin/${id}`),
  markRead: (id) => api.put(`/feedback/admin/${id}/read`),
  markAllRead: () => api.put('/feedback/admin/mark-all-read'),
  delete: (id) => api.delete(`/feedback/admin/${id}`)
};

// GDPR/DSGVO-API (Art. 15-22 DSGVO)
export const gdprAPI = {
  getPrivacyInfo: () => api.get('/gdpr/privacy-info'),
  getConsents: () => api.get('/gdpr/consent'),
  updateConsent: (data) => api.post('/gdpr/consent', data),
  exportData: () => api.get('/gdpr/export'),
  deleteAccount: (data) => api.delete('/gdpr/account', { data })
};

// Settings-API (DSGVO-Einstellungen, Compliance)
export const settingsAPI = {
  getAll: () => api.get('/settings'),
  getByCategory: (category) => api.get(`/settings/category/${category}`),
  update: (data) => api.put('/settings', data),
  getCompliance: () => api.get('/settings/compliance'),
  updateCompliance: (id, data) => api.put(`/settings/compliance/${id}`, data),
  getPublicPrivacy: () => api.get('/settings/public/privacy'),
};

// TimeTec-API
export const timetecAPI = {
  getStatus: () => api.get('/timetec/status'),
  testConnection: () => api.get('/timetec/test-connection'),
  getEmployees: () => api.get('/timetec/employees'),
  syncEmployees: (data) => api.post('/timetec/sync/employees', data),
  getDepartments: () => api.get('/timetec/departments'),
  syncDepartments: (data) => api.post('/timetec/sync/departments', data),
  getLeaveTypes: () => api.get('/timetec/leave-types'),
  requestLeave: (data) => api.post('/timetec/leave/request', data),
  getLeaveBalance: (userId, year) => api.get(`/timetec/leave/balance/${userId}`, { params: { year } }),
  getAttendance: (userId, startDate, endDate) => api.get(`/timetec/attendance/${userId}`, { params: { startDate, endDate } })
};

export default api;

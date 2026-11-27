import api from '@/lib/api';
import type {
  ContactRequest, JwtResponse, LoginRequest, RegisterRequest, User,
  ScanResult, CompareResult, BulkScanResult, ScanFeedback, DashboardStats, PageResult,
  AdminDashboardStats, SystemLog, ThreatEntry,
  ModelMetricsSummary,
} from '@/types';

// Public contact form API
export const contactApi = {
  submit: (data: ContactRequest) =>
    api.post<{ message: string }>('/contact', data).then(r => r.data),
};

export const assistantApi = {
  chat: (messages: Array<{ role: 'user' | 'assistant'; content: string }>) =>
    api.post<{ reply: string }>('/assistant/chat', { messages }).then(r => r.data),
};

// Auth API
export const authApi = {
  login: (data: LoginRequest) =>
    api.post<JwtResponse>('/auth/login', data).then(r => r.data),

  register: (data: RegisterRequest) =>
    api.post<JwtResponse>('/auth/register', data).then(r => r.data),

  googleLogin: (data: { credential: string }) =>
    api.post<JwtResponse>('/auth/google', data).then(r => r.data),

  requestPasswordReset: (email: string) =>
    api.post<{ message: string }>('/auth/forgot-password', { email }).then(r => r.data),

  resetPassword: (data: { token: string; password: string }) =>
    api.post<void>('/auth/reset-password', data).then(r => r.data),

  getMe: () =>
    api.get<User>('/auth/me').then(r => r.data),
};

// Scans API
export const scanApi = {
  submitScan: (url: string) =>
    api.post<ScanResult>('/scans', { url }).then(r => r.data),

  getScanById: (id: number | string) =>
    api.get<ScanResult>(`/scans/${id}`).then(r => r.data),

  getUserScans: (params?: { query?: string; filter?: string; page?: number; size?: number }) =>
    api.get<PageResult<ScanResult>>('/scans', { params }).then(r => r.data),

  deleteScan: (id: number) =>
    api.delete(`/scans/${id}`),

  compareUrls: (urlA: string, urlB: string) =>
    api.post<CompareResult>('/scans/compare', { urlA, urlB }).then(r => r.data),

  classifyBulk: (urls: string[]) =>
    api.post<BulkScanResult[]>('/scans/bulk', { urls }).then(r => r.data),
};

export const feedbackApi = {
  submit: (scanId: number, data: { reportedClassification: string; details: string }) =>
    api.post<ScanFeedback>(`/scans/${scanId}/feedback`, data).then(r => r.data),
};

// Dashboard API
export const dashboardApi = {
  getStats: () =>
    api.get<DashboardStats>('/dashboard').then(r => r.data),

  getModelMetrics: () =>
    api.get<ModelMetricsSummary>('/dashboard/model-metrics').then(r => r.data),
};

// Reports API
export const reportApi = {
  downloadReport: (scanId: number, phoneNumber: string) =>
    api.post(`/reports/${scanId}`, { phoneNumber }, { responseType: 'blob' }).then(r => {
      const url = URL.createObjectURL(r.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `phishurloriginals_Security_Report_${scanId}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    }),
};

// Admin API
export const adminApi = {
  getStats: () =>
    api.get<AdminDashboardStats>('/admin/stats').then(r => r.data),

  getAllUsers: () =>
    api.get<User[]>('/admin/users').then(r => r.data),

  toggleUserActive: (id: number) =>
    api.patch<User>(`/admin/users/${id}`).then(r => r.data),

  getAllScans: (params?: { query?: string; filter?: string; page?: number; size?: number }) =>
    api.get<PageResult<ScanResult>>('/admin/scans', { params }).then(r => r.data),

  getSystemLogs: (params?: { page?: number; size?: number }) =>
    api.get<PageResult<SystemLog>>('/admin/logs', { params }).then(r => r.data),

  getFeedback: (params?: { page?: number; size?: number }) =>
    api.get<PageResult<ScanFeedback>>('/admin/feedback', { params }).then(r => r.data),

  reviewFeedback: (id: number) =>
    api.patch<ScanFeedback>(`/admin/feedback/${id}`).then(r => r.data),

  getMlMetrics: () =>
    api.get('/admin/model').then(r => r.data),

  // Threat Database
  getThreats: (params?: { query?: string; category?: string; page?: number; size?: number }) =>
    api.get<PageResult<ThreatEntry>>('/admin/threats', { params }).then(r => r.data),

  addThreat: (data: ThreatEntry) =>
    api.post<ThreatEntry>('/admin/threats', data).then(r => r.data),

  updateThreat: (id: number, data: ThreatEntry) =>
    api.put<ThreatEntry>(`/admin/threats/${id}`, data).then(r => r.data),

  deleteThreat: (id: number) =>
    api.delete(`/admin/threats/${id}`),
};

// Health API
export const healthApi = {
  check: () =>
    api.get('/health').then(r => r.data),
};

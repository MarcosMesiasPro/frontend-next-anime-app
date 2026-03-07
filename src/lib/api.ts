import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('animenext_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('animenext_token');
      localStorage.removeItem('animenext_user');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const userApi = {
  getProfile: (id: string) => api.get(`/users/${id}`),
  updateProfile: (data: { username?: string; bio?: string; avatar?: string }) =>
    api.put('/users/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/users/password', data),
};

// ─── Favorites ───────────────────────────────────────────────────────────────
export const favoriteApi = {
  getAll: () => api.get('/favorites'),
  add: (data: {
    animeId: number;
    title: string;
    coverImage: string;
    format?: string;
    status?: string;
    averageScore?: number;
  }) => api.post('/favorites', data),
  remove: (animeId: number) => api.delete(`/favorites/${animeId}`),
  check: (animeId: number) => api.get(`/favorites/check/${animeId}`),
};

// ─── Comments ────────────────────────────────────────────────────────────────
export const commentApi = {
  getByAnime: (animeId: number, page = 1) =>
    api.get(`/comments/${animeId}?page=${page}&limit=20`),
  create: (animeId: number, content: string, parentId?: string) =>
    api.post(`/comments/${animeId}`, { content, ...(parentId && { parentId }) }),
  update: (id: string, content: string) =>
    api.put(`/comments/${id}`, { content }),
  delete: (id: string) => api.delete(`/comments/${id}`),
  toggleLike: (id: string) => api.post(`/comments/${id}/like`),
};

// ─── Follow ──────────────────────────────────────────────────────────────────
export const followApi = {
  toggle: (userId: string) => api.post(`/users/${userId}/follow`),
  check: (userId: string) => api.get(`/users/${userId}/follow/check`),
  getFollowing: () => api.get('/users/following'),
  getLikesStats: () => api.get('/users/stats/likes'),
};

// ─── Admin ───────────────────────────────────────────────────────────────────
export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (page = 1, search = '') =>
    api.get(`/admin/users?page=${page}&limit=20&search=${search}`),
  createUser: (data: { username: string; email: string; password: string; role?: string }) =>
    api.post('/admin/users', data),
  updateUser: (id: string, data: Record<string, unknown>) =>
    api.put(`/admin/users/${id}`, data),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  blockUser: (id: string) => api.post(`/admin/users/${id}/block`),
  getComments: (page = 1) => api.get(`/admin/comments?page=${page}&limit=20`),
  deleteComment: (id: string) => api.delete(`/admin/comments/${id}`),
};

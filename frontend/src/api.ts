import type { ApiResponse, Task, TaskStatus, User } from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1';

const request = async <T>(path: string, options: RequestInit = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const payload = (await response.json().catch(() => ({}))) as ApiResponse<T>;

  if (!response.ok) {
    throw new Error(payload.message || 'Request failed');
  }

  return payload.data as T;
};

export const authApi = {
  register: (body: { name: string; email: string; password: string }) =>
    request<User>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<User>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request<User>('/auth/me'),
  logout: () => request<{ success: true }>('/auth/logout', { method: 'POST' }),
};

export const taskApi = {
  list: () => request<Task[]>('/tasks'),
  create: (body: { title: string; description?: string; status?: TaskStatus }) =>
    request<Task>('/tasks', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: { title?: string; description?: string | null; status?: TaskStatus }) =>
    request<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id: string) => request<{ success: true }>(`/tasks/${id}`, { method: 'DELETE' }),
};

export const adminApi = {
  users: () => request<User[]>('/admin/users'),
  stats: () => request<{ users: number; tasks: number; adminUsers: number }>('/admin/stats'),
};
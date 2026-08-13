import axios, { AxiosError } from 'axios';
import type { AuthResponse, LoginDto, RegisterDto, User } from '../types/auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  headers: {
    'ngrok-skip-browser-warning': 'true',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function login(dto: LoginDto): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', dto);
  return data;
}

export async function register(dto: RegisterDto): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register', dto);
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>('/auth/me');
  return data;
}

export async function changePassword(dto: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>('/auth/change-password', dto);
  return data;
}

export function getApiError(error: unknown): string {
  if (error instanceof AxiosError && error.response?.data?.message) {
    const msg = error.response.data.message;
    return Array.isArray(msg) ? msg[0] : msg;
  }
  if (error instanceof AxiosError && error.response?.data?.error) {
    return error.response.data.error;
  }
  return 'Ocurrió un error inesperado';
}

export default api;

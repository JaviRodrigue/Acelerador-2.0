import type { UserProfile, FilterUsersQueryDto, PaginatedUsersResponseDto, PaginatedUserFilterResponse, CreateUserDto } from '../types/user';
import type { AuthResponse, User } from '../types/auth';
import api from './auth.service';

export async function getUsers(role?: string): Promise<UserProfile[]> {
  const params = role ? { role } : {};
  const { data } = await api.get<UserProfile[]>('/user', { params });
  return data;
}

export async function getFilteredUsers(query: FilterUsersQueryDto): Promise<PaginatedUsersResponseDto> {
  const { data } = await api.get<PaginatedUsersResponseDto>('/user/filter', { params: query });
  return data;
}

export async function getAdminUsers(query: FilterUsersQueryDto): Promise<PaginatedUserFilterResponse> {
  const { data } = await api.get<PaginatedUserFilterResponse>('/user/filter', { params: query });
  return data;
}

export async function getUserById(id: string): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>(`/user/${id}`);
  return data;
}

export async function updateUser(id: string, user: Partial<UserProfile>): Promise<UserProfile> {
  const { data } = await api.patch<UserProfile>(`/user/${id}`, user);
  return data;
}

export async function createUser(dto: CreateUserDto): Promise<User> {
  const { data } = await api.post<AuthResponse>('/auth/register', dto);
  return data.user;
}


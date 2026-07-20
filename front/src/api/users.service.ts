import { UserProfile, FilterUsersQueryDto, PaginatedUsersResponseDto } from '../types/user';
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

export async function getUserById(id: string): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>(`/user/${id}`);
  return data;
}

export async function updateUser(id: string, user: Partial<UserProfile>): Promise<UserProfile> {
  const { data } = await api.patch<UserProfile>(`/user/${id}`, user);
  return data;
}

export async function getUsersFiltered(params: FilterUsersParams): Promise<PaginatedUsersResponse> {
  const { data } = await api.get<PaginatedUsersResponse>('/user/filter', { params });
  return data;
}

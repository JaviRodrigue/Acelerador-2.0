import { UserProfile } from '../types/user';
import api from './auth.service';

export async function getUsers(): Promise<UserProfile[]> {
  const { data } = await api.get<UserProfile[]>('/user');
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

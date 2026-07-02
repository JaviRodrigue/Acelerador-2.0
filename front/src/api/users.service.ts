import api from './auth.service';

export interface UserBrief {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  roles?: { role: string }[];
}

export async function getUsers(): Promise<UserBrief[]> {
  const { data } = await api.get<UserBrief[]>('/user');
  return data;
}

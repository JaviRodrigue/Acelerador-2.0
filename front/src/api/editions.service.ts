import api from './auth.service';
import type { Edition, CreateEditionDto } from '../types/edition';

export async function getEditions(): Promise<Edition[]> {
  const { data } = await api.get<Edition[]>('/editions');
  return data;
}

export async function createEdition(dto: CreateEditionDto): Promise<Edition> {
  const { data } = await api.post<Edition>('/editions', dto);
  return data;
}

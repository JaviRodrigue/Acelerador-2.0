import api from './auth.service';
import type { Edition, EditionDetail, CreateEditionDto, UpdateEditionDto } from '../types/edition';

export async function getEditions(): Promise<Edition[]> {
  const { data } = await api.get<Edition[]>('/edition');
  return data;
}

export async function createEdition(dto: CreateEditionDto): Promise<Edition> {
  const { data } = await api.post<Edition>('/edition', dto);
  return data;
}

export async function updateEdition(id: string, dto: UpdateEditionDto): Promise<Edition> {
  const { data } = await api.patch<Edition>(`/edition/${id}`, dto);
  return data;
}

export async function getEdition(id: string): Promise<EditionDetail> {
  const { data } = await api.get<EditionDetail>(`/edition/${id}`);
  return data;
}

export async function deleteEdition(id: string): Promise<void> {
  await api.delete(`/edition/${id}`);
}

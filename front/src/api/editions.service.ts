import api from './auth.service';
import type { Edition, EditionInfo, PaginatedEditions, EditionDetail, CreateEditionDto, UpdateEditionDto, EditionStatus } from '../types/edition';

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

<<<<<<< HEAD
export async function updateEditionStatus(id: string, status: EditionStatus): Promise<Edition> {
  const { data } = await api.patch<Edition>(`/edition/${id}/status`, { status });
=======
export async function updateEditionStatus(id: string, status: EditionStatus): Promise<{ id: string; name: string; status: EditionStatus }> {
  const { data } = await api.patch<{ id: string; name: string; status: EditionStatus }>(`/edition/${id}/status`, { status });
>>>>>>> frontend
  return data;
}

export async function getEdition(id: string): Promise<EditionDetail> {
  const { data } = await api.get<EditionDetail>(`/edition/${id}`);
  return data;
}

export async function deleteEdition(id: string): Promise<void> {
  await api.delete(`/edition/${id}`);
}

export async function getCurrentEdition(): Promise<EditionInfo> {
  const { data } = await api.get<EditionInfo>('/edition/current');
  return data;
}

export async function getEditionHistory(page = 1, limit = 10): Promise<PaginatedEditions> {
  const { data } = await api.get<PaginatedEditions>('/edition/history', { params: { page, limit } });
  return data;
}

import api from './auth.service';
import type { EditionParticipant, CreateParticipantDto, UpdateParticipantDto, ParticipantStatus } from '../types/participant';

export async function getParticipants(editionId?: string): Promise<EditionParticipant[]> {
  const params = editionId ? { editionId } : {};
  const { data } = await api.get<EditionParticipant[]>('/edition-participant', { params });
  return data;
}

export async function createParticipant(dto: CreateParticipantDto): Promise<EditionParticipant> {
  const { data } = await api.post<EditionParticipant>('/edition-participant', dto);
  return data;
}

export async function updateParticipant(id: string, dto: UpdateParticipantDto): Promise<EditionParticipant> {
  const { data } = await api.patch<EditionParticipant>(`/edition-participant/${id}`, dto);
  return data;
}

export async function updateParticipantStatus(id: string, status: ParticipantStatus): Promise<EditionParticipant> {
  const { data } = await api.patch<EditionParticipant>(`/edition-participant/${id}/status`, { status });
  return data;
}

export async function deleteParticipant(id: string): Promise<void> {
  await api.delete(`/edition-participant/${id}`);
}

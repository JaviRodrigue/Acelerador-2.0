import api from './auth.service';
<<<<<<< HEAD
import type { EditionParticipant, CreateParticipantDto, UpdateParticipantDto, ParticipantStatus } from '../types/participant';
=======
import type { EditionParticipant, CreateParticipantDto, UpdateParticipantDto, ActiveParticipantResponse, ParticipantStatus } from '../types/participant';
>>>>>>> 406f242aa878c31b825e3c5164a385ab7c074106

export async function getParticipants(editionId?: string, organizationId?: string): Promise<EditionParticipant[]> {
  const params: Record<string, string> = {};
  if (editionId) params.editionId = editionId;
  if (organizationId) params.organizationId = organizationId;
  const { data } = await api.get<EditionParticipant[]>('/edition-participant', { params });
  return data;
}

export async function getActiveParticipants(): Promise<ActiveParticipantResponse[]> {
  const { data } = await api.get<ActiveParticipantResponse[]>('/edition-participant/active');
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

<<<<<<< HEAD
export async function updateParticipantStatus(id: string, status: ParticipantStatus): Promise<EditionParticipant> {
  const { data } = await api.patch<EditionParticipant>(`/edition-participant/${id}/status`, { status });
=======
export async function updateParticipantStatus(id: string, status: ParticipantStatus): Promise<{ id: string; status: ParticipantStatus }> {
  const { data } = await api.patch<{ id: string; status: ParticipantStatus }>(`/edition-participant/${id}/status`, { status });
>>>>>>> 406f242aa878c31b825e3c5164a385ab7c074106
  return data;
}

export async function deleteParticipant(id: string): Promise<void> {
  await api.delete(`/edition-participant/${id}`);
}

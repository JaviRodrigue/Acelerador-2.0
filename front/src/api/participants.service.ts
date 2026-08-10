import api from './auth.service';
import type { EditionParticipant, CreateParticipantDto, UpdateParticipantDto, ActiveParticipantResponse, ParticipantStatus } from '../types/participant';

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

export async function getMyParticipationStatus(): Promise<EditionParticipant> {
  const { data } = await api.get<EditionParticipant>('/edition-participant/my-status');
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

export async function getPastApprovedUsers(editionId: string, organizationId?: string): Promise<any[]> {
  const params: any = { editionId };
  if (organizationId) params.organizationId = organizationId;
  const response = await api.get<any[]>('/edition-participant/past-approved-users', { params });
  return response.data;
}

export async function bulkAddPastUsers(editionId: string, userIds: string[], organizationId?: string): Promise<void> {
  await api.post('/edition-participant/bulk-add-past-users', { editionId, userIds, organizationId });
}

export async function updateParticipantStatus(id: string, status: ParticipantStatus): Promise<EditionParticipant> {
  const { data } = await api.patch<EditionParticipant>(`/edition-participant/${id}/status`, { status });
  return data;
}

export async function deleteParticipant(id: string): Promise<void> {
  await api.delete(`/edition-participant/${id}`);
}

export async function getGraduateStatus(participantId: string): Promise<{ canGraduate: boolean; reason: string }> {
  const { data } = await api.get<{ canGraduate: boolean; reason: string }>(
    `/edition-participant/${participantId}/graduate-status`,
  );
  return data;
}

export async function updateParticipantMetrics(
  id: string,
  dto: { attendance?: string; participation?: string; observations?: string }
): Promise<any> {
  const { data } = await api.patch(`/edition-participant/${id}/metrics`, dto);
  return data;
}

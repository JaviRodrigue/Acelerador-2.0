import api from './auth.service';
import type { EditionMentor, CreateMentorDto, UpdateMentorDto, EnrollMentorDto, MentorStatus } from '../types/mentor';
import type { UserProfile } from '../types/user';

export async function getMentors(editionId?: string, organizationId?: string): Promise<EditionMentor[]> {
  const params: Record<string, string> = {};
  if (editionId) params.editionId = editionId;
  if (organizationId) params.organizationId = organizationId;
  const { data } = await api.get<EditionMentor[]>('/edition-mentor', { params });
  return data;
}

export async function createMentor(dto: CreateMentorDto): Promise<EditionMentor> {
  const { data } = await api.post<EditionMentor>('/edition-mentor', dto);
  return data;
}

export async function enrollMentor(dto: EnrollMentorDto): Promise<UserProfile> {
  const { data } = await api.post<UserProfile>('/admin/enroll-mentor', dto);
  return data;
}

export async function updateMentor(id: string, dto: UpdateMentorDto): Promise<EditionMentor> {
  const { data } = await api.patch<EditionMentor>(`/edition-mentor/${id}`, dto);
  return data;
}

export async function updateMentorStatus(id: string, status: MentorStatus): Promise<EditionMentor> {
  const { data } = await api.patch<EditionMentor>(`/edition-mentor/${id}/status`, { status });
  return data;
}

export async function deleteMentor(id: string): Promise<void> {
  await api.delete(`/edition-mentor/${id}`);
}

export async function getPastApprovedMentors(editionId: string, organizationId?: string): Promise<any[]> {
  const params: any = { editionId };
  if (organizationId) params.organizationId = organizationId;
  const response = await api.get<any[]>('/edition-mentor/past-approved-mentors', { params });
  return response.data;
}

export async function bulkAddPastMentors(editionId: string, userIds: string[], organizationId?: string): Promise<void> {
  await api.post('/edition-mentor/bulk-add-past-mentors', { editionId, userIds, organizationId });
}

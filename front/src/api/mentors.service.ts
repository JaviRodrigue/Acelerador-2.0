import api from './auth.service';
import type { EditionMentor, CreateMentorDto, UpdateMentorDto } from '../types/mentor';

export async function getMentors(): Promise<EditionMentor[]> {
  const { data } = await api.get<EditionMentor[]>('/edition-mentor');
  return data;
}

export async function createMentor(dto: CreateMentorDto): Promise<EditionMentor> {
  const { data } = await api.post<EditionMentor>('/edition-mentor', dto);
  return data;
}

export async function updateMentor(id: string, dto: UpdateMentorDto): Promise<EditionMentor> {
  const { data } = await api.patch<EditionMentor>(`/edition-mentor/${id}`, dto);
  return data;
}

export async function deleteMentor(id: string): Promise<void> {
  await api.delete(`/edition-mentor/${id}`);
}

import api from './auth.service';
import type { MilestoneSummary } from '../types/edition';

export interface CreateMilestoneDto {
  name: string;
  description?: string;
  date: string;
  type: 'REFERENCE' | 'DELIVERABLE';
  editionId: string;
}

export interface UpdateMilestoneDto {
  name?: string;
  description?: string;
  date?: string;
  type?: 'REFERENCE' | 'DELIVERABLE';
  status?: 'PENDING' | 'COMPLETED';
}

export type MilestoneStatus = 'PENDING' | 'COMPLETED';

export async function getMilestones(editionId?: string): Promise<MilestoneSummary[]> {
  const params = editionId ? { editionId } : {};
  const { data } = await api.get<MilestoneSummary[]>('/milestone', { params });
  return data;
}

export async function createMilestone(dto: CreateMilestoneDto): Promise<MilestoneSummary> {
  const { data } = await api.post<MilestoneSummary>('/milestone', dto);
  return data;
}

export async function updateMilestone(id: string, dto: UpdateMilestoneDto): Promise<MilestoneSummary> {
  const { data } = await api.patch<MilestoneSummary>(`/milestone/${id}`, dto);
  return data;
}

export async function updateMilestoneStatus(id: string, status: MilestoneStatus): Promise<MilestoneSummary> {
  const { data } = await api.patch<MilestoneSummary>(`/milestone/${id}/status`, { status });
  return data;
}

export async function deleteMilestone(id: string): Promise<void> {
  await api.delete(`/milestone/${id}`);
}

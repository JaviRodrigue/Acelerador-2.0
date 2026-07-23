import api from './auth.service';
import type { Followup, CreateFollowupDto } from '../types/followup';

export async function getFollowups(teamId?: string): Promise<Followup[]> {
  const params = teamId ? { teamId } : undefined;
  const { data } = await api.get<Followup[]>('/followup', { params });
  return data;
}

export async function createFollowup(dto: CreateFollowupDto): Promise<Followup> {
  const { data } = await api.post<Followup>('/followup/observation', dto);
  return data;
}

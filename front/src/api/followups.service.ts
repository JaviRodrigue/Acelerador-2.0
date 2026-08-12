import api from './auth.service';
import type {
  Followup,
  CreateFollowupDto,
  UpdateFollowupStatusDto,
} from '../types/followup';

export async function getFollowups(teamId?: string): Promise<Followup[]> {
  const params = teamId ? { teamId } : undefined;
  const { data } = await api.get<Followup[]>('/followup', { params });
  return data;
}

export async function createFollowup(dto: CreateFollowupDto): Promise<Followup> {
  const { data } = await api.post<Followup>('/followup/observation', dto);
  return data;
}

export async function updateFollowupStatus(
  id: string,
  dto: UpdateFollowupStatusDto,
): Promise<Followup> {
  const { data } = await api.patch<Followup>(`/followup/${id}/status`, dto);
  return data;
}

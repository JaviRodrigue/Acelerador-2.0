import { Followup, Observation } from '../types/followup';
import api from './auth.service';

export async function getFollowups(): Promise<Followup[]> {
  const { data } = await api.get<Followup[]>('/followup');
  return data;
}

export async function addObservation(teamId: string, message: string): Promise<Observation> {
  const { data } = await api.post<Observation>('/followup/observation', { teamId, message });
  return data;
}

import api from './auth.service';
import { Team, TeamDetail, TeamMine, TeamMessage, CreateTeamDto, UpdateTeamDto, AssignParticipantDto, RemoveParticipantDto, AssignMentorDto, RemoveMentorDto } from '../types/team';

export async function getTeams(editionId?: string): Promise<Team[]> {
  const params = editionId ? { editionId } : {};
  const { data } = await api.get<Team[]>('/team', { params });
  return data;
}

export async function getMyTeams(): Promise<TeamMine[]> {
  const { data } = await api.get<TeamMine[]>('/team/mine');
  return data;
}

export async function getTeam(id: string): Promise<TeamDetail> {
  const { data } = await api.get<TeamDetail>(`/team/${id}`);
  return data;
}

export async function createTeam(dto: CreateTeamDto): Promise<Team> {
  const { data } = await api.post<Team>('/team', dto);
  return data;
}

export async function updateTeam(id: string, dto: UpdateTeamDto): Promise<Team> {
  const { data } = await api.patch<Team>(`/team/${id}`, dto);
  return data;
}

export async function deleteTeam(id: string): Promise<void> {
  await api.delete(`/team/${id}`);
}

export async function assignParticipant(dto: AssignParticipantDto): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>('/team/assign-participant', dto);
  return data;
}

export async function removeParticipant(dto: RemoveParticipantDto): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>('/team/remove-participant', dto);
  return data;
}

export async function assignMentor(dto: AssignMentorDto): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>('/team/assign-mentor', dto);
  return data;
}

export async function removeMentor(dto: RemoveMentorDto): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>('/team/remove-mentor', dto);
  return data;
}

export async function getTeamMessages(teamId: string): Promise<TeamMessage[]> {
  const { data } = await api.get<TeamMessage[]>(`/team/${teamId}/messages`);
  return data;
}

export async function postTeamMessage(teamId: string, content: string): Promise<TeamMessage> {
  const { data } = await api.post<TeamMessage>(`/team/${teamId}/messages`, { content });
  return data;
}

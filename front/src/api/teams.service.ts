import api from './auth.service';
import { Team, TeamDetail, TeamMine, TeamMessage, CreateTeamDto, UpdateTeamDto, AssignParticipantDto, RemoveParticipantDto, AssignMentorDto, RemoveMentorDto, TeamListQuery, TeamPaginationQuery, PaginatedTeamResponse } from '../types/team';

export async function getTeams(query: TeamListQuery = {}): Promise<PaginatedTeamResponse<Team>> {
  const params: Record<string, string | number> = {};
  if (query.editionId) params.editionId = query.editionId;
  if (query.search) params.search = query.search;
  if (query.page) params.page = query.page;
  if (query.limit) params.limit = query.limit;
  const { data } = await api.get<PaginatedTeamResponse<Team>>('/team', { params });
  return data;
}

export async function getMyTeams(query: TeamPaginationQuery = {}): Promise<PaginatedTeamResponse<TeamMine>> {
  const params: Record<string, number> = {};
  if (query.page) params.page = query.page;
  if (query.limit) params.limit = query.limit;
  const { data } = await api.get<PaginatedTeamResponse<TeamMine>>('/team/mine', { params });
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

export async function updateTeamStatus(teamId: string, status: string): Promise<{ id: string; name: string; status: string }> {
  const { data } = await api.patch<{ id: string; name: string; status: string }>(`/team/${teamId}/status`, { status });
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

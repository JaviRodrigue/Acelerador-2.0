import api from './auth.service';
import type { Project, CreateProjectDto, UpdateProjectDto } from '../types/project';

export async function getProjects(editionId?: string): Promise<Project[]> {
  const params = editionId ? { editionId } : {};
  const { data } = await api.get<Project[]>('/project', { params });
  return data;
}

export async function getProject(id: string): Promise<Project> {
  const { data } = await api.get<Project>(`/project/${id}`);
  return data;
}

export async function createProject(dto: CreateProjectDto): Promise<Project> {
  const { data } = await api.post<Project>('/project', dto);
  return data;
}

export async function updateProject(id: string, dto: UpdateProjectDto): Promise<Project> {
  const { data } = await api.patch<Project>(`/project/${id}`, dto);
  return data;
}

export async function deleteProject(id: string): Promise<void> {
  await api.delete(`/project/${id}`);
}

export async function assignProjectToTeam(projectId: string, teamId: string): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>(`/project/${projectId}/assign`, { teamId });
  return data;
}

export type ProjectStatus = 'AVAILABLE' | 'ASSIGNED' | 'IN_DEVELOPMENT' | 'PRESENTED' | 'FINISHED' | 'REJECTED';

export interface Project {
  id: string;
  title: string;
  description?: string | null;
  status: ProjectStatus;
  editionId: string;
  editionName: string;
  createdAt: string;
  teamId?: string | null;
  teamName?: string | null;
  team?: { id: string; name: string } | null;
}

export interface CreateProjectDto {
  title: string;
  description?: string;
  editionId: string;
}

export interface UpdateProjectDto {
  title?: string;
  description?: string;
  status?: ProjectStatus;
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  AVAILABLE: 'Disponible',
  ASSIGNED: 'Asignado',
  IN_DEVELOPMENT: 'En desarrollo',
  PRESENTED: 'Presentado',
  FINISHED: 'Finalizado',
  REJECTED: 'Desaprobado',
};

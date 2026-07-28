import { Project } from '../../../project/entities/project.entity';
import { ProjectStatus } from '../../../../database/enums';

const STATUS_LABELS: Record<ProjectStatus, string> = {
  [ProjectStatus.AVAILABLE]: 'Disponible',
  [ProjectStatus.ASSIGNED]: 'Asignado',
  [ProjectStatus.IN_DEVELOPMENT]: 'En desarrollo',
  [ProjectStatus.PRESENTED]: 'Presentado',
  [ProjectStatus.FINISHED]: 'Finalizado',
  [ProjectStatus.REJECTED]: 'Desaprobado',
};

export class TeamProjectResponseDto {
  id: string;
  title: string;
  description: string | null;
  status: string;
  statusLabel: string;
  editionId: string;
  createdAt: Date;

  static from(project: Project): TeamProjectResponseDto {
    const dto = new TeamProjectResponseDto();
    dto.id = project?.id ?? null;
    dto.title = project?.title ?? null;
    dto.description = project?.description ?? null;
    dto.status = project?.status ?? null;
    dto.statusLabel = STATUS_LABELS[project?.status] ?? null;
    dto.editionId = project?.editionId ?? null;
    dto.createdAt = project?.createdAt ?? null;
    return dto;
  }
}

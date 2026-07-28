import { Project } from '../../../project/entities/project.entity';
import { ProjectStatus } from '../../../../database/enums';

const LABELS: Record<ProjectStatus, string> = {
  [ProjectStatus.AVAILABLE]: 'Disponible',
  [ProjectStatus.ASSIGNED]: 'Asignado',
  [ProjectStatus.IN_DEVELOPMENT]: 'En desarrollo',
  [ProjectStatus.PRESENTED]: 'Presentado',
  [ProjectStatus.FINISHED]: 'Finalizado',
  [ProjectStatus.REJECTED]: 'Desaprobado',
};

export class ProjectSummaryDto {
  id: string;
  title: string;
  description: string | null;
  status: ProjectStatus;
  statusLabel: string;

  static from(project: Project): ProjectSummaryDto {
    const dto = new ProjectSummaryDto();
    dto.id = project.id;
    dto.title = project.title;
    dto.description = project.description ?? null;
    dto.status = project.status;
    dto.statusLabel = LABELS[project.status];
    return dto;
  }
}

import { ProjectStatus } from '../../../database/enums';

export class ProjectResponseDto {
  id: string;
  title: string;
  description: string | null;
  status: ProjectStatus;
  editionId: string;
  editionName: string;
  teamId: string | null;
  teamName: string | null;
  createdAt: Date;

  static from(project: any): ProjectResponseDto {
    const dto = new ProjectResponseDto();
    dto.id = project?.id;
    dto.title = project?.title;
    dto.description = project?.description ?? null;
    dto.status = project?.status;
    dto.editionId = project?.editionId;
    dto.editionName = project?.edition?.name ?? '';
    dto.teamId = project?.team?.id ?? null;
    dto.teamName = project?.team?.name ?? null;
    dto.createdAt = project?.createdAt;
    return dto;
  }
}

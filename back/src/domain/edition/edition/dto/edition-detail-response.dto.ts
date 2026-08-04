import { Edition } from '../entities/edition.entity';
import {
  EditionStatus,
  ProjectStatus,
  TeamStatus,
  ParticipantStatus,
  MentorStatus,
  MilestoneType,
  MilestoneStatus,
} from '../../../../database/enums';
import { ParticipantSummaryDto } from './participant-summary.dto';
import { MentorSummaryDto } from './mentor-summary.dto';
import { ProjectSummaryDto } from './project-summary.dto';
import { TeamSummaryDto } from './team-summary.dto';
import { MilestoneSummaryDto } from './milestone-summary.dto';

const EDITION_LABELS: Record<EditionStatus, string> = {
  [EditionStatus.PLANNED]: 'Planificada',
  [EditionStatus.OPEN]: 'Convocatoria abierta',
  [EditionStatus.TEAM_FORMING]: 'Armado de Equipos',
  [EditionStatus.EXECUTION]: 'Ejecución',
  [EditionStatus.CLOSING]: 'En cierre',
  [EditionStatus.FINISHED]: 'Finalizada',
  [EditionStatus.ARCHIVED]: 'Archivada',
};

export class EditionDetailResponseDto {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  status: EditionStatus;
  statusLabel: string;
  createdAt: Date;
  projects: ProjectSummaryDto[];
  teams: TeamSummaryDto[];
  participants: ParticipantSummaryDto[];
  mentors: MentorSummaryDto[];
  milestones: MilestoneSummaryDto[];

  static from(edition: Edition): EditionDetailResponseDto {
    const dto = new EditionDetailResponseDto();
    dto.id = edition.id;
    dto.name = edition.name;
    dto.description = edition.description ?? null;
    dto.startDate = edition.startDate;
    dto.endDate = edition.endDate;
    dto.status = edition.status;
    dto.statusLabel = EDITION_LABELS[edition.status];
    dto.createdAt = edition.createdAt;

    dto.projects = (edition.projects ?? []).map((p) =>
      ProjectSummaryDto.from(p),
    );
    dto.teams = (edition.teams ?? []).map((t) => TeamSummaryDto.from(t));
    dto.participants = (edition.participants ?? []).map((p) =>
      ParticipantSummaryDto.from(p),
    );
    dto.mentors = (edition.mentors ?? []).map((m) => MentorSummaryDto.from(m));
    const totalTeams = edition.teams?.length || 0;
    dto.milestones = (edition.milestones ?? []).map((m) =>
      MilestoneSummaryDto.from(m, totalTeams),
    );

    return dto;
  }
}

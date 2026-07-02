import { Team } from '../../../team/team/entities/team.entity';
import { TeamStatus } from '../../../../database/enums'; // from enums

const LABELS: Record<TeamStatus, string> = {
  [TeamStatus.FORMING]: 'Formándose',
  [TeamStatus.ACTIVE]: 'Activo',
  [TeamStatus.WITH_ALERTS]: 'Con alertas',
  [TeamStatus.FINISHED]: 'Finalizado',
};

export class TeamSummaryDto {
  id: string;
  name: string;
  status: TeamStatus;
  statusLabel: string;

  static from(team: Team): TeamSummaryDto {
    const dto = new TeamSummaryDto();
    dto.id = team.id;
    dto.name = team.name;
    dto.status = team.status;
    dto.statusLabel = LABELS[team.status];
    return dto;
  }
}

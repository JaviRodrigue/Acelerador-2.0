import { Milestone } from '../../milestone/entities/milestone.entity';
import { MilestoneType, MilestoneStatus } from '../../../../database/enums';

const TYPE_LABELS: Record<MilestoneType, string> = {
  [MilestoneType.REFERENCE]: 'Referencia',
  [MilestoneType.DELIVERABLE]: 'Entregable',
};

const STATUS_LABELS: Record<MilestoneStatus, string> = {
  [MilestoneStatus.PENDING]: 'Pendiente',
  [MilestoneStatus.COMPLETED]: 'Completado',
};

export class MilestoneSummaryDto {
  id: string;
  name: string;
  description: string | null;
  date: string;
  type: MilestoneType;
  typeLabel: string;
  status: MilestoneStatus;
  statusLabel: string;
  completedTeams?: number;
  totalTeams?: number;

  static from(milestone: Milestone, totalTeams?: number): MilestoneSummaryDto {
    const dto = new MilestoneSummaryDto();
    dto.id = milestone.id;
    dto.name = milestone.name;
    dto.description = milestone.description ?? null;
    dto.date = milestone.date;
    dto.type = milestone.type;
    dto.typeLabel = TYPE_LABELS[milestone.type];
    dto.status = milestone.status;
    dto.statusLabel = STATUS_LABELS[milestone.status];
    dto.totalTeams = totalTeams;
    if (milestone.teamMilestones) {
      dto.completedTeams = milestone.teamMilestones.filter((tm: any) =>
        tm.status === 'DELIVERED' || tm.status === 'APPROVED' || tm.status === 'OBSERVED'
      ).length;
    } else {
      dto.completedTeams = 0;
    }
    return dto;
  }
}

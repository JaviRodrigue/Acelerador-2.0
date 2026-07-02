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

  static from(milestone: Milestone): MilestoneSummaryDto {
    const dto = new MilestoneSummaryDto();
    dto.id = milestone.id;
    dto.name = milestone.name;
    dto.description = milestone.description ?? null;
    dto.date = milestone.date;
    dto.type = milestone.type;
    dto.typeLabel = TYPE_LABELS[milestone.type];
    dto.status = milestone.status;
    dto.statusLabel = STATUS_LABELS[milestone.status];
    return dto;
  }
}

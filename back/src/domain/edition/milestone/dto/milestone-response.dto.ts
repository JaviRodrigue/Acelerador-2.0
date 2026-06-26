import { MilestoneStatus, MilestoneType } from '../entities/milestone.entity';

export class MilestoneResponseDto {
  id: string;
  name: string;
  description: string | null;
  date: string;
  type: MilestoneType;
  typeLabel: string;
  status: MilestoneStatus;
  statusLabel: string;
  editionId: string;

  static from(milestone: any): MilestoneResponseDto {
    const dto = new MilestoneResponseDto();

    dto.id = milestone.id;
    dto.name = milestone.name;
    dto.description = milestone.description ?? null;
    dto.date = milestone.date;
    dto.type = milestone.type;
    dto.status = milestone.status;
    dto.editionId = milestone.editionId;

    dto.typeLabel =
      milestone.type === MilestoneType.REFERENCE
        ? 'Hito de referencia'
        : 'Entrega';

    dto.statusLabel =
      milestone.status === MilestoneStatus.PENDING ? 'Pendiente' : 'Completado';

    return dto;
  }
}

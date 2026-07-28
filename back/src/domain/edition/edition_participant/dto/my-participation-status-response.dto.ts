import { ParticipantStatus } from '../../../../database/enums';

export class MyParticipationStatusResponseDto {
  participationId: string;
  editionId: string;
  editionName: string;
  status: ParticipantStatus;
  statusLabel: string;
  createdAt: Date;

  static from(data: {
    participationId: string;
    editionId: string;
    editionName: string;
    status: ParticipantStatus;
    createdAt: Date;
  }): MyParticipationStatusResponseDto {
    const dto = new MyParticipationStatusResponseDto();
    dto.participationId = data.participationId;
    dto.editionId = data.editionId;
    dto.editionName = data.editionName;
    dto.status = data.status;
    dto.createdAt = data.createdAt;

    const statusLabels: Record<ParticipantStatus, string> = {
      [ParticipantStatus.REGISTERED]:
        'Registrado, pendiente de validación por tu ONG',
      [ParticipantStatus.PENDING_VALIDATION]: 'En proceso de validación',
      [ParticipantStatus.APPROVED]: 'Aprobado, esperando asignación de equipo',
      [ParticipantStatus.REJECTED]: 'No aprobado para esta edición',
      [ParticipantStatus.ASSIGNED]: 'Asignado a un equipo',
      [ParticipantStatus.ACTIVE]: 'Participando activamente',
      [ParticipantStatus.INACTIVE]: 'Inactivo',
      [ParticipantStatus.FINISHED]: 'Participación finalizada',
    };

    dto.statusLabel = statusLabels[data.status];

    return dto;
  }
}

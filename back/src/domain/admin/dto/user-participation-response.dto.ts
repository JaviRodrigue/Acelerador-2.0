import { ParticipantStatus } from '../../../database/enums';

const STATUS_LABELS: Record<ParticipantStatus, string> = {
  [ParticipantStatus.REGISTERED]: 'Registrado',
  [ParticipantStatus.PENDING_VALIDATION]: 'Pendiente de validación',
  [ParticipantStatus.APPROVED]: 'Aprobado',
  [ParticipantStatus.REJECTED]: 'Rechazado',
  [ParticipantStatus.ASSIGNED]: 'Asignado a equipo',
  [ParticipantStatus.ACTIVE]: 'Participando activamente',
  [ParticipantStatus.INACTIVE]: 'Inactivo',
  [ParticipantStatus.FINISHED]: 'Finalizado',
};

export class UserParticipationResponseDto {
  participationId: string;
  userId: string;
  fullName: string;
  email: string;
  editionName: string;
  status: string;
  statusLabel: string;
  organizationName: string | null;
  teamName: string | null;

  static from(ep: any): UserParticipationResponseDto {
    const dto = new UserParticipationResponseDto();

    dto.participationId = ep.id;
    dto.userId = ep.user?.id ?? '';
    dto.fullName = (ep.user?.firstName ?? '') + ' ' + (ep.user?.lastName ?? '');
    dto.email = ep.user?.email ?? '';
    dto.editionName = ep.edition?.name ?? '';
    dto.status = ep.status;
    dto.statusLabel =
      STATUS_LABELS[ep.status as ParticipantStatus] ?? ep.status;
    dto.organizationName = ep.organization?.name ?? null;
    dto.teamName = ep.teamAssignments?.[0]?.team?.name ?? null;

    return dto;
  }
}

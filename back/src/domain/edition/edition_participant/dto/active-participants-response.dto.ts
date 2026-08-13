import { ParticipantStatus } from '../../../../database/enums';

export class ActiveParticipantResponseDto {
  participationId: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  status: string;
  statusLabel: string;
  organizationId: string | null;
  organizationName: string | null;
  teamId: string | null;
  teamName: string | null;
  editionId: string | null;
  editionName: string | null;
  projectName: string | null;
  observations: string | null;
  attendance: string | null;
  participation: string | null;

  static from(ep: any): ActiveParticipantResponseDto {
    const dto = new ActiveParticipantResponseDto();
    dto.participationId = ep.id;
    dto.userId = ep.user?.id ?? '';
    dto.firstName = ep.user?.firstName ?? '';
    dto.lastName = ep.user?.lastName ?? '';
    dto.email = ep.user?.email ?? '';
    dto.avatarUrl = ep.user?.avatarUrl ?? null;
    dto.status = ep.status;

    let label = '';
    switch (ep.status) {
      case ParticipantStatus.REGISTERED:
        label = 'Registrado';
        break;
      case ParticipantStatus.PENDING_VALIDATION:
        label = 'Pendiente de validación';
        break;
      case ParticipantStatus.APPROVED:
        label = 'Aprobado';
        break;
      case ParticipantStatus.REJECTED:
        label = 'Rechazado';
        break;
      case ParticipantStatus.ASSIGNED:
        label = 'Asignado a equipo';
        break;
      case ParticipantStatus.ACTIVE:
        label = 'Participando activamente';
        break;
      case ParticipantStatus.FINISHED:
        label = 'Finalizado';
        break;
      default:
        label = ep.status ?? '';
        break;
    }
    dto.statusLabel = label;

    dto.organizationId = ep.organization?.id ?? null;
    dto.organizationName = ep.organization?.name ?? null;
    dto.teamId = ep.teamAssignments?.[0]?.team?.id ?? null;
    dto.teamName = ep.teamAssignments?.[0]?.team?.name ?? null;
    dto.editionId = ep.edition?.id ?? null;
    dto.editionName = ep.edition?.name ?? null;
    dto.projectName = ep.teamAssignments?.[0]?.team?.project?.title ?? ep.teamAssignments?.[0]?.team?.project?.name ?? null;
    dto.observations = ep.observations ?? null;
    dto.attendance = ep.attendance ?? null;
    dto.participation = ep.participation ?? null;

    return dto;
  }
}

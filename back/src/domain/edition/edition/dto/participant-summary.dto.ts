import { EditionParticipant } from '../../edition_participant/entities/edition_participant.entity';
import { ParticipantStatus } from '../../../../database/enums';

const LABELS: Record<ParticipantStatus, string> = {
  [ParticipantStatus.REGISTERED]: 'Registrado',
  [ParticipantStatus.PENDING_VALIDATION]: 'Pendiente de validación',
  [ParticipantStatus.APPROVED]: 'Aprobado',
  [ParticipantStatus.REJECTED]: 'Rechazado',
  [ParticipantStatus.ASSIGNED]: 'Asignado',
  [ParticipantStatus.ACTIVE]: 'Activo',
  [ParticipantStatus.INACTIVE]: 'Inactivo',
  [ParticipantStatus.FINISHED]: 'Finalizado',
};

export class ParticipantSummaryDto {
  id: string;
  status: ParticipantStatus;
  statusLabel: string;
  user: { id: string; firstName: string; lastName: string; email: string };
  organization: { id: string; name: string; type: string } | null;

  static from(participant: EditionParticipant): ParticipantSummaryDto {
    const dto = new ParticipantSummaryDto();
    dto.id = participant.id;
    dto.status = participant.status;
    dto.statusLabel = LABELS[participant.status];
    dto.user = participant.user
      ? {
          id: participant.user.id,
          firstName: participant.user.firstName,
          lastName: participant.user.lastName,
          email: participant.user.email,
        }
      : { id: '', firstName: '', lastName: '', email: '' };
    dto.organization = participant.organization
      ? {
          id: participant.organization.id,
          name: participant.organization.name,
          type: participant.organization.type,
        }
      : null;
    return dto;
  }
}

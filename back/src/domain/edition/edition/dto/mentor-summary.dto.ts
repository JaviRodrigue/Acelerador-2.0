import { EditionMentor } from '../../edition_mentor/entities/edition_mentor.entity';
import { MentorStatus } from '../../../../database/enums';

const LABELS: Record<MentorStatus, string> = {
  [MentorStatus.REGISTERED]: 'Registrado',
  [MentorStatus.PENDING_VALIDATION]: 'Pendiente de validación',
  [MentorStatus.APPROVED]: 'Aprobado',
  [MentorStatus.REJECTED]: 'Rechazado',
  [MentorStatus.ASSIGNED]: 'Asignado',
  [MentorStatus.ACTIVE]: 'Activo',
  [MentorStatus.FINISHED]: 'Finalizado',
};

export class MentorSummaryDto {
  id: string;
  status: MentorStatus;
  statusLabel: string;
  user: { id: string; firstName: string; lastName: string; email: string };
  organization: { id: string; name: string; type: string } | null;

  static from(mentor: EditionMentor): MentorSummaryDto {
    const dto = new MentorSummaryDto();
    dto.id = mentor.id;
    dto.status = mentor.status;
    dto.statusLabel = LABELS[mentor.status];
    dto.user = mentor.user
      ? {
          id: mentor.user.id,
          firstName: mentor.user.firstName,
          lastName: mentor.user.lastName,
          email: mentor.user.email,
        }
      : { id: '', firstName: '', lastName: '', email: '' };
    dto.organization = mentor.organization
      ? {
          id: mentor.organization.id,
          name: mentor.organization.name,
          type: mentor.organization.type,
        }
      : null;
    return dto;
  }
}

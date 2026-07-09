import { MentorStatus } from '../../../../database/enums';

export class ActiveMentorResponseDto {
  mentorId: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  status: string;
  statusLabel: string;
  organizationId: string | null;
  organizationName: string | null;

  static from(em: any): ActiveMentorResponseDto {
    const dto = new ActiveMentorResponseDto();
    dto.mentorId = em.id;
    dto.userId = em.user?.id ?? '';
    dto.firstName = em.user?.firstName ?? '';
    dto.lastName = em.user?.lastName ?? '';
    dto.email = em.user?.email ?? '';
    dto.avatarUrl = em.user?.avatarUrl ?? null;
    dto.status = em.status;

    let label = '';
    switch (em.status) {
      case MentorStatus.REGISTERED:
        label = 'Registrado';
        break;
      case MentorStatus.PENDING_VALIDATION:
        label = 'Pendiente de validación';
        break;
      case MentorStatus.APPROVED:
        label = 'Aprobado';
        break;
      case MentorStatus.ASSIGNED:
        label = 'Asignado a equipo';
        break;
      case MentorStatus.ACTIVE:
        label = 'Mentoreando activamente';
        break;
      case MentorStatus.FINISHED:
        label = 'Finalizado';
        break;
      default:
        label = em.status ?? '';
        break;
    }
    dto.statusLabel = label;

    dto.organizationId = em.organization?.id ?? null;
    dto.organizationName = em.organization?.name ?? null;

    return dto;
  }
}

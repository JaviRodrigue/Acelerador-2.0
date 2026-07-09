export type MentorStatus = 'REGISTERED' | 'PENDING_VALIDATION' | 'APPROVED' | 'REJECTED' | 'ASSIGNED' | 'ACTIVE' | 'FINISHED';

export interface EditionMentor {
  id: string;
  editionId: string;
  userId: string;
  organizationId?: string;
  status: MentorStatus;
  createdAt: string;
  user?: { id: string; firstName: string; lastName: string; email: string };
  organization?: { id: string; name: string; type: string } | null;
}

export interface CreateMentorDto {
  editionId: string;
  userId: string;
  organizationId?: string;
}

export interface UpdateMentorDto {
  status?: MentorStatus;
  organizationId?: string;
}

export interface EnrollMentorDto {
  firstName: string;
  lastName: string;
  email: string;
  organizationId: string;
  editionId: string;
  password: string;
}

export const MENTOR_STATUS_LABELS: Record<MentorStatus, string> = {
  REGISTERED: 'Registrado',
  PENDING_VALIDATION: 'Pendiente de validación',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado',
  ASSIGNED: 'Asignado',
  ACTIVE: 'Activo',
  FINISHED: 'Finalizado',
};

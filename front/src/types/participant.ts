export type ParticipantStatus = 'REGISTERED' | 'PENDING_VALIDATION' | 'APPROVED' | 'REJECTED' | 'ASSIGNED' | 'ACTIVE' | 'FINISHED';

export interface EditionParticipant {
  id: string;
  editionId: string;
  userId: string;
  organizationId?: string;
  status: ParticipantStatus;
  createdAt: string;
  user?: { id: string; firstName: string; lastName: string; email: string };
  organization?: { id: string; name: string; type: string } | null;
}

export interface CreateParticipantDto {
  editionId: string;
  userId: string;
  organizationId?: string;
}

export interface UpdateParticipantDto {
  status?: ParticipantStatus;
  organizationId?: string;
}

export const PARTICIPANT_STATUS_LABELS: Record<ParticipantStatus, string> = {
  REGISTERED: 'Registrado',
  PENDING_VALIDATION: 'Pendiente de validación',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado',
  ASSIGNED: 'Asignado',
  ACTIVE: 'Activo',
  FINISHED: 'Finalizado',
};

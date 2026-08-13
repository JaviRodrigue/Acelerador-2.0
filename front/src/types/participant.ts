export type ParticipantStatus = 'REGISTERED' | 'PENDING_VALIDATION' | 'APPROVED' | 'REJECTED' | 'ASSIGNED' | 'ACTIVE' | 'INACTIVE' | 'FINISHED';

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
  organizationId: string;
}

export interface UpdateParticipantDto {
  status?: ParticipantStatus;
  organizationId?: string;
}

export interface ActiveParticipantResponse {
  participationId: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  status: ParticipantStatus;
  statusLabel: string;
  organizationId: string | null;
  organizationName: string | null;
  teamId: string | null;
  teamName: string | null;
  editionId: string | null;
  editionName?: string;
  projectName: string | null;
  observations?: string | null;
  attendance?: string | null;
  participation?: string | null;
}

export const PARTICIPANT_STATUS_LABELS: Record<ParticipantStatus, string> = {
  REGISTERED: 'Registrado',
  PENDING_VALIDATION: 'Pendiente de validación',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado',
  ASSIGNED: 'Asignado',
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
  FINISHED: 'Finalizado',
};

export const PARTICIPANT_STATUS_COLORS: Record<ParticipantStatus, { bg: string; color: string }> = {
  REGISTERED:         { bg: '#DBEAFE', color: '#1D4ED8' },
  PENDING_VALIDATION: { bg: '#FEF3C7', color: '#D97706' },
  APPROVED:           { bg: '#DCFCE7', color: '#16A34A' },
  REJECTED:           { bg: '#FEE2E2', color: '#DC2626' },
  ASSIGNED:           { bg: '#EDE9FE', color: '#6D28D9' },
  ACTIVE:             { bg: '#DCFCE7', color: '#16A34A' },
  INACTIVE:           { bg: '#FEE2E2', color: '#DC2626' },
  FINISHED:           { bg: '#F1F5F9', color: '#475569' },
};

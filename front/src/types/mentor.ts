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
  edition?: { id: string; name: string } | null;
  teamAssignments?: {
    team?: {
      id: string;
      name: string;
      project?: { id: string; title: string } | null;
      participants?: { participant?: { user?: { id: string; firstName: string; lastName: string; email: string } } }[];
    };
  }[];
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

export const MENTOR_STATUS_COLORS: Record<MentorStatus, { bg: string; color: string }> = {
  REGISTERED:         { bg: '#DBEAFE', color: '#1D4ED8' },
  PENDING_VALIDATION: { bg: '#FEF3C7', color: '#D97706' },
  APPROVED:           { bg: '#DCFCE7', color: '#16A34A' },
  REJECTED:           { bg: '#FEE2E2', color: '#DC2626' },
  ASSIGNED:           { bg: '#E0E7FF', color: '#4338CA' },
  ACTIVE:             { bg: '#DCFCE7', color: '#15803D' },
  FINISHED:           { bg: '#F1F5F9', color: '#475569' },
};

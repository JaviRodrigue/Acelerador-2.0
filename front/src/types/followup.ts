export const FOLLOWUP_CATEGORIES = {
  AVANCE: 'AVANCE',
  ALERTA: 'ALERTA',
  OBSERVACION_GENERAL: 'OBSERVACION_GENERAL',
} as const;

export type FollowupCategory = (typeof FOLLOWUP_CATEGORIES)[keyof typeof FOLLOWUP_CATEGORIES];

export const FOLLOWUP_CATEGORY_LABELS: Record<FollowupCategory, string> = {
  AVANCE: 'Avance',
  ALERTA: 'Alerta',
  OBSERVACION_GENERAL: 'Observación General',
};

export const FOLLOWUP_CATEGORY_COLORS: Record<FollowupCategory, string> = {
  AVANCE: '#1976d2',
  ALERTA: '#ed6c02',
  OBSERVACION_GENERAL: '#757575',
};

export const FOLLOWUP_STATUSES = {
  PENDING: 'PENDING',
  IN_REVIEW: 'IN_REVIEW',
  RESOLVED: 'RESOLVED',
} as const;

export type FollowupStatus = (typeof FOLLOWUP_STATUSES)[keyof typeof FOLLOWUP_STATUSES];

export const FOLLOWUP_STATUS_LABELS: Record<FollowupStatus, string> = {
  PENDING: 'Pendiente',
  IN_REVIEW: 'En revisión',
  RESOLVED: 'Resuelta',
};

export const FOLLOWUP_STATUS_COLORS: Record<FollowupStatus, 'default' | 'info' | 'success' | 'warning'> = {
  PENDING: 'warning',
  IN_REVIEW: 'info',
  RESOLVED: 'success',
};

export interface Followup {
  id: string;
  teamId: string;
  teamName: string | null;
  authorId: string;
  authorName: string | null;
  participantId?: string | null;
  participantName?: string | null;
  milestoneId?: string | null;
  title?: string | null;
  content: string;
  category: FollowupCategory;
  isAlert: boolean;
  status?: FollowupStatus;
  resolvedById?: string | null;
  resolvedByName?: string | null;
  resolutionComment?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
}

export interface CreateFollowupDto {
  teamId: string;
  title?: string;
  content: string;
  category: FollowupCategory;
  isAlert?: boolean;
  participantId?: string;
  milestoneId?: string;
  status?: FollowupStatus;
}

export interface UpdateFollowupStatusDto {
  status: FollowupStatus;
  comment?: string;
}

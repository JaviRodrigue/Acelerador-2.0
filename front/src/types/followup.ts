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

export interface Followup {
  id: string;
  teamId: string;
  teamName: string | null;
  authorId: string;
  authorName: string | null;
  participantId?: string | null;
  participantName?: string | null;
  title?: string | null;
  content: string;
  category: FollowupCategory;
  isAlert: boolean;
  createdAt: string;
}

export interface CreateFollowupDto {
  teamId: string;
  title?: string;
  content: string;
  category: FollowupCategory;
  isAlert?: boolean;
  participantId?: string;
}

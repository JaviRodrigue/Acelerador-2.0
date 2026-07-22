import api from './auth.service';
import { getEdition, getCurrentEdition } from './editions.service';
import type { Edition, EditionDetail } from '../types/edition';

export interface DashboardData {
  editions: Edition[];
  editionsCount: number;
  organizations: OrgItem[];
  currentEdition: Edition | null;
  currentEditionDetail: EditionDetail | null;
}

export interface OrgItem {
  id: string;
  name: string;
  type: string;
  active: boolean;
}

export interface MentorAlert {
  followupId: string;
  teamId: string;
  teamName: string;
  mentorName: string;
  alerts: string;
  participationLevel: string;
  attendance: boolean;
  createdAt: string;
}

export interface UserParticipation {
  participationId: string;
  userId: string;
  fullName: string;
  email: string;
  editionName: string;
  status: string;
  statusLabel: string;
  organizationName: string | null;
  teamName: string | null;
}

export interface TeamProgress {
  teamId: string;
  teamName: string;
  teamStatus: string;
  projectTitle: string | null;
  totalParticipants: number;
  totalFollowups: number;
  lastObservation: string | null;
  hasAlerts: boolean;
  lastAttendance: boolean | null;
}

export async function getDashboardData(): Promise<DashboardData> {
  const [editionsRes, orgsRes] = await Promise.all([
    api.get<Edition[]>('/edition'),
    api.get<OrgItem[]>('/organization'),
  ]);

  const editionsList = editionsRes.data;
  let currentEdition: Edition | null = null;
  let currentEditionDetail: EditionDetail | null = null;

  try {
    const activeEdition = await getCurrentEdition();
    currentEdition = activeEdition;
    currentEditionDetail = await getEdition(activeEdition.id);
  } catch {
    // No hay edición activa — queda null
  }

  return {
    editions: editionsList,
    editionsCount: editionsList.length,
    organizations: orgsRes.data,
    currentEdition,
    currentEditionDetail,
  };
}

export async function getMentorAlerts(): Promise<MentorAlert[]> {
  try {
    const { data } = await api.get<MentorAlert[]>('/admin/mentor-alerts');
    return data;
  } catch {
    return [];
  }
}

export async function getUserParticipation(editionId?: string): Promise<UserParticipation[]> {
  try {
    const params = editionId ? { editionId } : undefined;
    const { data } = await api.get<UserParticipation[]>('/admin/user-participation', { params });
    return data;
  } catch {
    return [];
  }
}

export async function getTeamProgress(editionId?: string): Promise<TeamProgress[]> {
  try {
    const params = editionId ? { editionId } : undefined;
    const { data } = await api.get<TeamProgress[]>('/admin/team-progress', { params });
    return data;
  } catch {
    return [];
  }
}

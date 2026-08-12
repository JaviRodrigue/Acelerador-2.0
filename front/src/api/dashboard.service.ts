import api from './auth.service';
import { getEdition, getCurrentEdition } from './editions.service';
import { getAllOrganizations } from './organizations.service';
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
  authorName: string;
  title: string;
  content: string;
  category: string;
  isAlert: boolean;
  status: string;
  resolutionComment: string | null;
  resolvedByName: string | null;
  resolvedAt: string | null;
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
  teamMilestones?: any[];
}

export async function getDashboardData(): Promise<DashboardData> {
  const [editionsRes, orgsList] = await Promise.all([
    api.get<Edition[]>('/edition'),
    getAllOrganizations(),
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
    organizations: orgsList,
    currentEdition,
    currentEditionDetail,
  };
}

export async function getMentorAlerts(status?: string): Promise<MentorAlert[]> {
  const params = status ? { status } : undefined;
  const { data } = await api.get<MentorAlert[]>('/admin/mentor-alerts', { params });
  return data;
}

export async function getUserParticipation(editionId?: string): Promise<UserParticipation[]> {
  const params = editionId ? { editionId } : undefined;
  const { data } = await api.get<UserParticipation[]>('/admin/user-participation', { params });
  return data;
}

export async function getTeamProgress(editionId?: string): Promise<TeamProgress[]> {
  const params = editionId ? { editionId } : undefined;
  const { data } = await api.get<TeamProgress[]>('/admin/team-progress', { params });
  return data;
}

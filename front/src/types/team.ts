export type TeamStatus = 'FORMING' | 'ACTIVE' | 'WITH_ALERTS' | 'FINISHED';

export interface MemberResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
  participantStatus?: string;
  participationId?: string;
}

export interface TeamMine {
  id: string;
  name: string;
  status: TeamStatus;
  project: { id: string; title: string; description: string | null; status: string } | null;
  participants: MemberResponse[];
  mentors: MemberResponse[];
}

export interface Team {
  id: string;
  name: string;
  status: TeamStatus;
  editionId: string;
  projectId?: string;
  createdAt: string;
  project?: { id: string; title: string } | null;
  edition?: { id: string; name: string } | null;
  participantCount?: number;
  mentorCount?: number;
}

export interface TeamMember {
  id: string;
  participantId?: string;
  mentorId?: string;
  user: { id: string; firstName: string; lastName: string; email: string };
  organization?: { id: string; name: string } | null;
}

export interface TeamDetail {
  id: string;
  name: string;
  status: TeamStatus;
  editionId: string;
  projectId?: string;
  project?: { id: string; title: string; description: string | null; status: string; } | null;
  edition?: { id: string; name: string } | null;
  participants: { id: string; participant: TeamMember }[];
  mentors: { id: string; mentor: TeamMember }[];
}

export interface CreateTeamDto {
  name: string;
  editionId: string;
}

export interface UpdateTeamDto {
  name?: string;
  status?: TeamStatus;
}

export interface AssignParticipantDto {
  teamId: string;
  participantId: string;
}

export interface RemoveParticipantDto {
  teamId: string;
  participantId: string;
}

export interface AssignMentorDto {
  teamId: string;
  mentorId: string;
}

export interface RemoveMentorDto {
  teamId: string;
  mentorId: string;
}

export interface TeamMessageAuthor {
  userId: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  role: string;
}

export interface TeamMessage {
  id: string;
  teamId: string;
  content: string;
  createdAt: string;
  author: TeamMessageAuthor;
}

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Admin',
  PARTICIPANT: 'Participante',
  MENTOR: 'Mentor',
  JUDGE: 'Juez',
  NGO_MANAGER: 'ONG',
  COMPANY_MANAGER: 'Empresa',
};

export const TEAM_STATUS_LABELS: Record<TeamStatus, string> = {
  FORMING: 'Formándose',
  ACTIVE: 'Activo',
  WITH_ALERTS: 'Con alertas',
  FINISHED: 'Finalizado',
};

export interface TeamListQuery {
  editionId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface TeamPaginationQuery {
  page?: number;
  limit?: number;
}

export interface PaginatedTeamResponse<T = Team | TeamMine> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

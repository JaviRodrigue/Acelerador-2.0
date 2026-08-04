export type EditionStatus = 'PLANNED' | 'OPEN' | 'TEAM_FORMING' | 'EXECUTION' | 'CLOSING' | 'FINISHED' | 'ARCHIVED';

export interface Edition {
  id: string;
  name: string;
  description?: string | null;
  status: EditionStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
  teamCount?: number;
}

export interface CreateEditionDto {
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
}

export interface UpdateEditionDto {
  name?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status?: EditionStatus;
}

export interface UserSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface OrgSummary {
  id: string;
  name: string;
  type: string;
}

export interface ProjectSummary {
  id: string;
  title: string;
  description: string | null;
  status: string;
  statusLabel: string;
}

export interface TeamSummary {
  id: string;
  name: string;
  status: string;
  statusLabel: string;
}

export interface ParticipantSummary {
  id: string;
  status: string;
  statusLabel: string;
  user: UserSummary;
  organization: OrgSummary | null;
}

export interface MentorSummary {
  id: string;
  status: string;
  statusLabel: string;
  user: UserSummary;
  organization: OrgSummary | null;
}

export interface MilestoneSummary {
  id: string;
  name: string;
  description: string | null;
  date: string;
  type: string;
  typeLabel: string;
  status: string;
  statusLabel: string;
  completedTeams?: number;
  totalTeams?: number;
}

export interface EditionInfo {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  status: EditionStatus;
  statusLabel: string;
  createdAt: string;
}

export interface EditionHistoryItem {
  id: string;
  name: string;
  status: EditionStatus;
  startDate: string;
  year: number | null;
  totalTeams: number;
}

export interface PaginatedEditions {
  data: EditionHistoryItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface EditionDetail {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  status: EditionStatus;
  statusLabel: string;
  createdAt: string;
  projects: ProjectSummary[];
  teams: TeamSummary[];
  participants: ParticipantSummary[];
  mentors: MentorSummary[];
  milestones: MilestoneSummary[];
}

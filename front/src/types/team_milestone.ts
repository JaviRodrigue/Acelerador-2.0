import { MilestoneSummary } from './edition';

export type TeamMilestoneStatus = 'PENDING' | 'DELIVERED' | 'APPROVED' | 'OBSERVED';

export interface TeamMilestone {
  id: string;
  teamId: string;
  milestoneId: string;
  deliveryLink: string | null;
  comment: string | null;
  reviewComment?: string | null;
  status: TeamMilestoneStatus;
  createdAt: string;
  updatedAt: string;
  milestone?: MilestoneSummary;
}

export interface DeliverTeamMilestoneDto {
  deliveryLink: string;
  comment?: string;
}

export interface UpdateTeamMilestoneStatusDto {
  status: TeamMilestoneStatus;
  comment?: string;
}

import api from './auth.service';
import {
  TeamMilestone,
  DeliverTeamMilestoneDto,
  UpdateTeamMilestoneStatusDto,
} from '../types/team_milestone';

export const getTeamMilestones = async (teamId: string): Promise<TeamMilestone[]> => {
  const { data } = await api.get(`/team-milestones/${teamId}`);
  return data;
};

export const deliverTeamMilestone = async (
  teamId: string,
  milestoneId: string,
  dto: DeliverTeamMilestoneDto,
): Promise<TeamMilestone> => {
  const { data } = await api.post(`/team-milestones/${teamId}/${milestoneId}/deliver`, dto);
  return data;
};

export const updateTeamMilestoneStatus = async (
  teamId: string,
  milestoneId: string,
  dto: UpdateTeamMilestoneStatusDto,
): Promise<TeamMilestone> => {
  const { data } = await api.patch(`/team-milestones/${teamId}/${milestoneId}/status`, dto);
  return data;
};

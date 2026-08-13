export class TeamProgressResponseDto {
  teamId: string;
  teamName: string;
  teamStatus: string;
  projectTitle: string | null;
  totalParticipants: number;
  totalFollowups: number;
  lastObservation: string | null;
  hasAlerts: boolean;
  teamMilestones?: any[];

  static from(team: any): TeamProgressResponseDto {
    const dto = new TeamProgressResponseDto();
    const followup = team.followups?.[0];

    dto.teamId = team.id;
    dto.teamName = team.name;
    dto.teamStatus = team.status;
    dto.projectTitle = team.project?.title ?? null;
    dto.totalParticipants = (team.participants ?? []).length;
    dto.totalFollowups = (team.followups ?? []).length;
    dto.lastObservation = followup?.content ?? null;
    dto.hasAlerts = (team.followups ?? []).some(
      (f: any) => f.isAlert && (f.status === 'PENDING' || f.status === 'IN_REVIEW')
    );
    dto.teamMilestones = team.teamMilestones ?? [];

    return dto;
  }
}

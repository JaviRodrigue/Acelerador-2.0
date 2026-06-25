export class TeamProgressResponseDto {
  teamId: string;
  teamName: string;
  teamStatus: string;
  projectTitle: string | null;
  totalParticipants: number;
  totalFollowups: number;
  lastObservation: string | null;
  hasAlerts: boolean;
  lastAttendance: boolean | null;

  static from(team: any): TeamProgressResponseDto {
    const dto = new TeamProgressResponseDto();
    const followup = team.followups?.[0];

    dto.teamId = team.id;
    dto.teamName = team.name;
    dto.teamStatus = team.status;
    dto.projectTitle = team.project?.title ?? null;
    dto.totalParticipants = (team.participants ?? []).length;
    dto.totalFollowups = (team.followups ?? []).length;
    dto.lastObservation = followup?.observations ?? null;
    dto.hasAlerts = !!(followup?.alerts && followup.alerts.trim().length > 0);
    dto.lastAttendance = followup?.attendance ?? null;

    return dto;
  }
}

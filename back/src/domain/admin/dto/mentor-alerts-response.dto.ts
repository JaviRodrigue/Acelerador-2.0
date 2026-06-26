export class MentorAlertResponseDto {
  followupId: string;
  teamId: string;
  teamName: string;
  mentorName: string;
  alerts: string;
  participationLevel: string;
  attendance: boolean;
  createdAt: Date;

  static from(followup: any): MentorAlertResponseDto {
    const dto = new MentorAlertResponseDto();

    dto.followupId = followup.id;
    dto.teamId = followup.team?.id ?? '';
    dto.teamName = followup.team?.name ?? '';
    dto.mentorName =
      (followup.mentor?.user?.firstName ?? '') +
      ' ' +
      (followup.mentor?.user?.lastName ?? '');
    dto.alerts = followup.alerts;
    dto.participationLevel = followup.participationLevel;
    dto.attendance = followup.attendance;
    dto.createdAt = followup.createdAt;

    return dto;
  }
}

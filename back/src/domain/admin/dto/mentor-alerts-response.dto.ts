export class MentorAlertResponseDto {
  followupId: string;
  teamId: string;
  teamName: string;
  authorName: string;
  title: string;
  content: string;
  category: string;
  isAlert: boolean;
  createdAt: Date;

  static from(followup: any): MentorAlertResponseDto {
    const dto = new MentorAlertResponseDto();

    dto.followupId = followup.id;
    dto.teamId = followup.team?.id ?? '';
    dto.teamName = followup.team?.name ?? '';
    dto.authorName =
      (followup.author?.firstName ?? '') +
      ' ' +
      (followup.author?.lastName ?? '');
    dto.title = followup.title ?? '';
    dto.content = followup.content ?? '';
    dto.category = followup.category ?? 'OBSERVACION_GENERAL';
    dto.isAlert = followup.isAlert ?? false;
    dto.createdAt = followup.createdAt;

    return dto;
  }
}

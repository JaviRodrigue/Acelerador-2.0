export class ActiveOrganizationResponseDto {
  id: string;
  name: string;
  type: string;
  description: string | null;
  active: boolean;
  totalParticipants: number;
  totalMentors: number;

  static from(
    org: any,
    participantCount: number,
    mentorCount: number,
  ): ActiveOrganizationResponseDto {
    const dto = new ActiveOrganizationResponseDto();
    dto.id = org.id;
    dto.name = org.name;
    dto.type = org.type;
    dto.description = org.description ?? null;
    dto.active = org.active;
    dto.totalParticipants = participantCount;
    dto.totalMentors = mentorCount;
    return dto;
  }
}

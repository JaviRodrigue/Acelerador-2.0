export class TeamMessageResponseDto {
  id: string;
  teamId: string;
  content: string;
  createdAt: Date;
  author: {
    userId: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    role: string;
  };

  static from(message: any, role?: string): TeamMessageResponseDto {
    const dto = new TeamMessageResponseDto();
    dto.id = message?.id;
    dto.teamId = message?.teamId;
    dto.content = message?.content;
    dto.createdAt = message?.createdAt;
    dto.author = {
      userId: message?.user?.id ?? '',
      firstName: message?.user?.firstName ?? '',
      lastName: message?.user?.lastName ?? '',
      avatarUrl: message?.user?.avatarUrl ?? null,
      role: role ?? '',
    };
    return dto;
  }
}

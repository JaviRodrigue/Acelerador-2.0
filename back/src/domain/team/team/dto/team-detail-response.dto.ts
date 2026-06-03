import { TeamStatus } from '../entities/team.entity';

export class MemberResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
}

export class ProjectInTeamResponseDto {
  id: string;
  name: string;
}

export class TeamDetailResponseDto {
  id: string;
  name: string;
  status: TeamStatus | null;
  project: ProjectInTeamResponseDto | null;
  teamParticipants: MemberResponseDto[];
  teamMentors: MemberResponseDto[];

  static from(team: any): TeamDetailResponseDto {
    const response = new TeamDetailResponseDto();

    response.id = team?.id ?? '';
    response.name = team?.name ?? '';
    response.status = team?.status ?? null;
    response.project = team?.project
      ? {
          id: team?.project?.id ?? '',
          name: team?.project?.name ?? '',
        }
      : null;

    response.teamParticipants =
      team?.participants?.map((teamParticipant: any) => ({
        id: teamParticipant?.participant?.user?.id ?? '',
        firstName: teamParticipant?.participant?.user?.firstName ?? '',
        lastName: teamParticipant?.participant?.user?.lastName ?? '',
        email: teamParticipant?.participant?.user?.email ?? '',
        avatarUrl: teamParticipant?.participant?.user?.avatarUrl ?? '',
      })) ?? [];

    response.teamMentors =
      team?.mentors?.map((teamMentor: any) => ({
        id: teamMentor?.mentor?.user?.id ?? '',
        firstName: teamMentor?.mentor?.user?.firstName ?? '',
        lastName: teamMentor?.mentor?.user?.lastName ?? '',
        email: teamMentor?.mentor?.user?.email ?? '',
        avatarUrl: teamMentor?.mentor?.user?.avatarUrl ?? '',
      })) ?? [];

    return response;
  }
}

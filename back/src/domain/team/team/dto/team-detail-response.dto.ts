import { ParticipantStatus } from '../../../../database/enums';
import { TeamStatus } from '../entities/team.entity';

export class MemberResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
  participantStatus?: ParticipantStatus;
  participationId?: string;
}

export class ProjectInTeamResponseDto {
  id: string;
  title: string;
  description: string | null;
  status: string;
}

export class TeamDetailResponseDto {
  id: string;
  name: string;
  status: TeamStatus | null;
  project: ProjectInTeamResponseDto | null;
  participants: MemberResponseDto[];
  mentors: MemberResponseDto[];

  static from(team: any): TeamDetailResponseDto {
    const response = new TeamDetailResponseDto();

    response.id = team?.id ?? '';
    response.name = team?.name ?? '';
    response.status = team?.status ?? null;
    response.project = team?.project
      ? {
          id: team?.project?.id ?? '',
          title: team?.project?.title ?? '',
          description: team?.project?.description ?? null,
          status: team?.project?.status ?? '',
        }
      : null;

    response.participants =
      team?.participants?.map((teamParticipant: any) => ({
        id: teamParticipant?.participant?.user?.id ?? '',
        firstName: teamParticipant?.participant?.user?.firstName ?? '',
        lastName: teamParticipant?.participant?.user?.lastName ?? '',
        email: teamParticipant?.participant?.user?.email ?? '',
        avatarUrl: teamParticipant?.participant?.user?.avatarUrl ?? '',
        participantStatus: teamParticipant?.participant?.status ?? undefined,
        participationId: teamParticipant?.participant?.id ?? undefined,
      })) ?? [];

    response.mentors =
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

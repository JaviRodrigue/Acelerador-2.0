import { IsUUID } from 'class-validator';

export class CreateTeamMentorDto {
  @IsUUID()
  teamId: string;

  @IsUUID()
  mentorId: string;
}


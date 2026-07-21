import { IsUUID } from 'class-validator';

export class AssignMentorDto {
  @IsUUID()
  teamId: string;

  @IsUUID()
  mentorId: string;
}

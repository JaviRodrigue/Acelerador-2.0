import { IsUUID } from 'class-validator';

export class RemoveMentorDto {
  @IsUUID()
  teamId: string;

  @IsUUID()
  mentorId: string;
}

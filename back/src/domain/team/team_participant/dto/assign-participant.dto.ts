import { IsUUID } from 'class-validator';

export class AssignParticipantDto {
  @IsUUID()
  teamId: string;

  @IsUUID()
  participantId: string;
}

import { IsUUID } from 'class-validator';

export class RemoveParticipantDto {
  @IsUUID()
  teamId: string;

  @IsUUID()
  participantId: string;
}

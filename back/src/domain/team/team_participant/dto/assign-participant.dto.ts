import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AssignParticipantDto {
  @ApiProperty({ description: 'The ID of the team' })
  @IsUUID()
  teamId: string;

  @ApiProperty({ description: 'The ID of the participant' })
  @IsUUID()
  participantId: string;
}

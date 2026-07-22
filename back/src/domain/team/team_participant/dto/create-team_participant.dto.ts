import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateTeamParticipantDto {
  @ApiProperty({
    description: 'The ID of the team',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  teamId: string;

  @ApiProperty({
    description: 'The ID of the participant',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  participantId: string;
}


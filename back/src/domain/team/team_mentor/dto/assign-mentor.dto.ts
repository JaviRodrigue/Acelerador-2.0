import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AssignMentorDto {
  @ApiProperty({ description: 'The ID of the team' })
  @IsUUID()
  teamId: string;

  @ApiProperty({ description: 'The ID of the mentor' })
  @IsUUID()
  mentorId: string;
}

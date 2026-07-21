import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AssignToTeamDto {
  @ApiProperty({ description: 'The ID of the team to assign the project to' })
  @IsUUID()
  teamId: string;
}

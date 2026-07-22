import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { TeamStatus } from '../../../../database/enums';

export class UpdateTeamDto {
  @ApiProperty({
    description: 'The name of the team',
    example: 'The A-Team',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'The status of the team',
    example: TeamStatus.ACTIVE,
    required: false,
  })
  @IsOptional()
  @IsEnum(TeamStatus)
  status?: TeamStatus;
}

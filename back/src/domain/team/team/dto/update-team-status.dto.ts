import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TeamStatus } from '../../../../database/enums';

export class UpdateTeamStatusDto {
  @ApiProperty({
    description: 'Nuevo estado del equipo',
    enum: TeamStatus,
    example: TeamStatus.ACTIVE,
  })
  @IsEnum(TeamStatus)
  status: TeamStatus;
}

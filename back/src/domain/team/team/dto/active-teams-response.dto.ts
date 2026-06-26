import { ApiProperty } from '@nestjs/swagger';
import { TeamStatus } from '../../../../database/enums';
import { Team } from '../entities/team.entity';

export class ActiveTeamResponseDto {
  @ApiProperty({ description: 'Team ID', example: 'uuid' })
  id: string;

  @ApiProperty({ description: 'Team name', example: 'Team Alpha' })
  name: string;

  @ApiProperty({
    description: 'Team status',
    enum: TeamStatus,
    example: TeamStatus.ACTIVE,
  })
  status: TeamStatus;

  @ApiProperty({ description: 'Edition ID', example: 'uuid', nullable: true })
  editionId: string | null;

  static from(team: Team): ActiveTeamResponseDto {
    const dto = new ActiveTeamResponseDto();
    dto.id = team?.id ?? null;
    dto.name = team?.name ?? null;
    dto.status = team?.status ?? null;
    dto.editionId = team?.editionId ?? null;
    return dto;
  }
}

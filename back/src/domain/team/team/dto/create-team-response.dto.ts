import { Team } from '../entities/team.entity';

export class CreateTeamResponseDto {
  id: string;
  name: string;
  status: string;
  editionId: string;
  createdAt: Date;

  static from(team: Team): CreateTeamResponseDto {
    const dto = new CreateTeamResponseDto();
    dto.id = team.id;
    dto.name = team.name;
    dto.status = team.status;
    dto.editionId = team.editionId;
    dto.createdAt = team.createdAt;
    return dto;
  }
}

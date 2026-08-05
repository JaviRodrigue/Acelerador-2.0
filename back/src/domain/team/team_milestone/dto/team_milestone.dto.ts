import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';
import { TeamMilestoneStatus } from '../entities/team_milestone.entity';

export class DeliverTeamMilestoneDto {
  @IsNotEmpty()
  @IsUrl({}, { message: 'El entregable debe ser una URL válida' })
  deliveryLink: string;

  @IsOptional()
  @IsString()
  comment?: string;
}

export class UpdateTeamMilestoneStatusDto {
  @IsEnum(TeamMilestoneStatus)
  status: TeamMilestoneStatus;

  @IsOptional()
  @IsString()
  comment?: string;
}

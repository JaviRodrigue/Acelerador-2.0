import { IsString, IsOptional, IsEnum } from 'class-validator';
import { TeamStatus } from '../../../../database/enums';

export class UpdateTeamDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(TeamStatus)
  status?: TeamStatus;
}

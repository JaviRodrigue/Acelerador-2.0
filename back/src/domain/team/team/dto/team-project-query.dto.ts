import { IsEnum, IsOptional } from 'class-validator';
import { ProjectStatus } from '../../../../database/enums';

export class TeamProjectQueryDto {
  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;
}

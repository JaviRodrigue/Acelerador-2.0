import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ProjectStatus } from '../../../database/enums';

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;
}

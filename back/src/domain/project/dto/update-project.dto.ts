import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ProjectStatus } from '../../../database/enums';

export class UpdateProjectDto {
  @ApiProperty({
    description: 'The title of the project',
    example: 'My Awesome Project',
    required: false,
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'A description of the project',
    example: 'This is a project about...',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'The status of the project',
    example: ProjectStatus.IN_DEVELOPMENT,
    required: false,
  })
  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;
}

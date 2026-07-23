import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty({ description: 'The title of the project', example: 'My Awesome Project' })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'A description of the project',
    example: 'This is a project about...',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'The ID of the edition this project belongs to' })
  @IsUUID()
  editionId: string;
}

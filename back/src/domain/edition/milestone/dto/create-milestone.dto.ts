import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { MilestoneType } from '../../../../database/enums';

export class CreateMilestoneDto {
  @ApiProperty({ description: 'The name of the milestone', example: 'Sprint 1' })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'A description of the milestone',
    example: 'The first sprint of the project',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'The date of the milestone',
    example: '2024-01-15',
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    description: 'The type of the milestone',
    example: MilestoneType.DELIVERABLE,
  })
  @IsEnum(MilestoneType)
  type: MilestoneType;

  @ApiProperty({ description: 'The ID of the edition this milestone belongs to' })
  @IsUUID()
  editionId: string;
}

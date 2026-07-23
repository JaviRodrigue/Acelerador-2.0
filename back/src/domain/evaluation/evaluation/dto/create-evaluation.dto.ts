import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { EvaluationResult } from '../../../../database/enums';

export class CreateEvaluationDto {
  @ApiProperty({
    description: 'The ID of the edition',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  editionId: string;

  @ApiProperty({
    description: 'The ID of the project',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  projectId: string;

  @ApiPropertyOptional({
    description: 'Observations or comments about the evaluation',
  })
  @IsString()
  @IsOptional()
  observations?: string;

  @ApiProperty({
    description: 'The result of the evaluation',
    enum: EvaluationResult,
  })
  @IsEnum(EvaluationResult)
  result: EvaluationResult;
}

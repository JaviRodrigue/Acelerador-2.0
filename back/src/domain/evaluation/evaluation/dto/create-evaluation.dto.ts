import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsUUID } from 'class-validator';

export class CreateEvaluationDto {
  @ApiProperty({
    description: 'The ID of the judge',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  judgeId: string;

  @ApiProperty({
    description: 'The ID of the project',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  projectId: string;

  @ApiProperty({
    description: 'The ID of the milestone',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  milestoneId: string;

  @ApiProperty({
    description: 'The score of the evaluation',
    example: 5,
  })
  @IsNumber()
  score: number;

  @ApiProperty({
    description: 'A comment for the evaluation',
    example: 'Great progress!',
  })
  @IsString()
  comment: string;
}


import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateEditionDto {
  @ApiProperty({ description: 'The name of the edition', example: 'Q1 2024' })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'A description of the edition',
    example: 'The first quarter edition of 2024',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'The start date of the edition',
    example: '2024-01-01',
  })
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: 'The end date of the edition',
    example: '2024-03-31',
  })
  @IsDateString()
  endDate: string;
}

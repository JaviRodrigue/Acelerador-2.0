import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateParticipantMetricsDto {
  @ApiProperty({ description: 'Percentage or status of attendance', example: '95%', required: false })
  @IsOptional()
  @IsString()
  attendance?: string;

  @ApiProperty({ description: 'Level of participation', example: 'Excelente', required: false })
  @IsOptional()
  @IsString()
  participation?: string;

  @ApiProperty({ description: 'Observations note for the participant', example: 'Líder de equipo y muy comprometida', required: false })
  @IsOptional()
  @IsString()
  observations?: string;
}

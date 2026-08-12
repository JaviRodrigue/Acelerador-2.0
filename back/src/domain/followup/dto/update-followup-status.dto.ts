import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FollowupStatus } from '../../../database/enums';

export class UpdateFollowupStatusDto {
  @ApiProperty({
    description: 'Nuevo estado de la alerta',
    enum: FollowupStatus,
    example: FollowupStatus.RESOLVED,
  })
  @IsEnum(FollowupStatus)
  status: FollowupStatus;

  @ApiPropertyOptional({
    description: 'Comentario del admin / autor sobre la resolución o acción',
    example: 'El equipo ya corrigió el entregable.',
  })
  @IsOptional()
  @IsString()
  comment?: string;
}
import {
  IsUUID,
  IsString,
  IsOptional,
  IsEnum,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FollowupCategory, FollowupStatus } from '../../../database/enums';

export class CreateFollowupDto {
  @ApiPropertyOptional({
    description: 'ID del equipo (opcional para observaciones personales de ONG)',
    example: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeee0001',
  })
  @IsOptional()
  @IsUUID()
  teamId?: string;

  @ApiPropertyOptional({
    description: 'Título de la observación',
    example: 'Avance del sprint 1',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Contenido de la observación',
    example: 'El equipo avanzó bien en la sprint actual',
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'Categoría de la observación',
    enum: FollowupCategory,
    example: FollowupCategory.AVANCE,
  })
  @IsEnum(FollowupCategory)
  category: FollowupCategory;

  @ApiPropertyOptional({
    description: 'Marcar como alerta crítica para el admin',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  isAlert?: boolean;

  @ApiPropertyOptional({
    description: 'ID del participante (si es observación individual)',
    example: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeee0002',
  })
  @IsOptional()
  @IsUUID()
  participantId?: string;

  @ApiPropertyOptional({
    description: 'ID del hito (si la observación está asociada a un hito)',
    example: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeee0003',
  })
  @IsOptional()
  @IsUUID()
  milestoneId?: string;

  @ApiPropertyOptional({
    description:
      'Estado de la alerta (por defecto PENDIENTE cuando isAlert es true)',
    enum: FollowupStatus,
    example: FollowupStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(FollowupStatus)
  status?: FollowupStatus;
}

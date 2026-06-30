import {
  IsUUID,
  IsString,
  IsOptional,
  IsEnum,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ParticipationLevel } from '../../../database/enums';

export class CreateFollowupDto {
  @ApiProperty({
    description: 'ID del equipo',
    example: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeee0001',
  })
  @IsUUID()
  teamId: string;

  @ApiPropertyOptional({
    description: 'Observaciones generales sobre el equipo',
    example: 'El equipo avanzó bien esta semana',
  })
  @IsOptional()
  @IsString()
  observations?: string;

  @ApiPropertyOptional({
    description: 'Alertas o puntos de atención',
    example: 'Falta coordinación interna',
  })
  @IsOptional()
  @IsString()
  alerts?: string;

  @ApiProperty({
    description: 'Nivel de participación del equipo',
    enum: ParticipationLevel,
    example: ParticipationLevel.HIGH,
  })
  @IsEnum(ParticipationLevel)
  participationLevel: ParticipationLevel;

  @ApiProperty({
    description: 'Si el equipo asistió a la reunión',
    example: true,
  })
  @IsBoolean()
  attendance: boolean;
}

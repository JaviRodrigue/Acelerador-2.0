import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FollowupCategory } from '../../../database/enums';

export class FollowupResponseDto {
  @ApiProperty({ description: 'ID del seguimiento', example: 'uuid' })
  id: string;

  @ApiProperty({ description: 'ID del equipo', example: 'uuid' })
  teamId: string;

  @ApiProperty({
    description: 'Nombre del equipo',
    example: 'Team Alpha',
    nullable: true,
  })
  teamName: string | null;

  @ApiProperty({
    description: 'ID del autor',
    example: 'uuid',
  })
  authorId: string;

  @ApiProperty({
    description: 'Nombre completo del autor',
    example: 'Juan Pérez',
    nullable: true,
  })
  authorName: string | null;

  @ApiPropertyOptional({
    description: 'ID del participante (si es observación individual)',
    example: 'uuid',
  })
  participantId?: string | null;

  @ApiPropertyOptional({
    description: 'Nombre del participante',
    example: 'María López',
    nullable: true,
  })
  participantName?: string | null;

  @ApiPropertyOptional({
    description: 'Título de la observación',
    example: 'Avance del sprint 1',
    nullable: true,
  })
  title: string | null;

  @ApiProperty({
    description: 'Contenido de la observación',
    example: 'El equipo avanzó bien.',
  })
  content: string;

  @ApiProperty({
    description: 'Categoría de la observación',
    enum: FollowupCategory,
    example: FollowupCategory.AVANCE,
  })
  category: FollowupCategory;

  @ApiProperty({
    description: 'Indica si es una alerta crítica',
    example: false,
  })
  isAlert: boolean;

  @ApiProperty({
    description: 'Fecha de creación',
    example: '2026-07-10T17:24:31.000Z',
  })
  createdAt: Date;

  static from(f: any): FollowupResponseDto {
    const dto = new FollowupResponseDto();
    dto.id = f.id;
    dto.teamId = f.teamId;
    dto.teamName = f.team?.name ?? null;

    dto.authorId = f.authorId ?? f.author?.id ?? '';
    const authorFirst = f.author?.firstName ?? '';
    const authorLast = f.author?.lastName ?? '';
    dto.authorName =
      authorFirst === '' && authorLast === ''
        ? null
        : authorFirst + ' ' + authorLast;

    dto.participantId = f.participantId ?? null;
    if (f.participant) {
      const pFirst = f.participant.firstName ?? '';
      const pLast = f.participant.lastName ?? '';
      dto.participantName =
        pFirst === '' && pLast === '' ? null : pFirst + ' ' + pLast;
    } else {
      dto.participantName = null;
    }

    dto.title = f.title ?? null;
    dto.content = f.content ?? '';
    dto.category = f.category ?? FollowupCategory.OBSERVACION_GENERAL;
    dto.isAlert = f.isAlert ?? false;
    dto.createdAt = f.createdAt;

    return dto;
  }
}

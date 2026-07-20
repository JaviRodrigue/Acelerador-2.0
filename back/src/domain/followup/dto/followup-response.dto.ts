import { ApiProperty } from '@nestjs/swagger';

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
    description: 'Nombre completo del mentor',
    example: 'Juan Pérez',
    nullable: true,
  })
  mentorName: string | null;

  @ApiProperty({
    description: 'Observaciones generales',
    example: 'El equipo avanzó bien.',
    nullable: true,
  })
  observations: string | null;

  @ApiProperty({
    description: 'Alertas o puntos de atención',
    example: 'Falta coordinación.',
    nullable: true,
  })
  alerts: string | null;

  @ApiProperty({
    description: 'Indica si tiene alertas cargadas',
    example: false,
  })
  hasAlerts: boolean;

  @ApiProperty({
    description: 'Nivel de participación del equipo',
    example: 'HIGH',
  })
  participationLevel: string;

  @ApiProperty({
    description: 'Si el equipo asistió a la reunión',
    example: true,
  })
  attendance: boolean;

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

    const firstName = f.mentor?.user?.firstName ?? '';
    const lastName = f.mentor?.user?.lastName ?? '';
    dto.mentorName =
      firstName === '' && lastName === '' ? null : firstName + ' ' + lastName;

    dto.observations = f.observations ?? null;
    dto.alerts = f.alerts ?? null;
    dto.hasAlerts = !!(f.alerts && f.alerts.trim().length > 0);
    dto.participationLevel = f.participationLevel;
    dto.attendance = f.attendance;
    dto.createdAt = f.createdAt;

    return dto;
  }
}

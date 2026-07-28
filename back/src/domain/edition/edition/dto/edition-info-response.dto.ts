import { Edition } from '../entities/edition.entity';
import { EditionStatus } from '../../../../database/enums';

export class EditionInfoResponseDto {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  status: EditionStatus;
  statusLabel: string;
  createdAt: Date;

  static from(edition: Edition): EditionInfoResponseDto {
    const dto = new EditionInfoResponseDto();
    dto.id = edition.id;
    dto.name = edition.name;
    dto.description = edition.description ?? null;
    dto.startDate = edition.startDate;
    dto.endDate = edition.endDate;
    dto.status = edition.status;
    dto.createdAt = edition.createdAt;

    const statusLabels: Record<EditionStatus, string> = {
      [EditionStatus.PLANNED]: 'Planificada',
      [EditionStatus.OPEN]: 'Convocatoria abierta',
      [EditionStatus.TEAM_FORMING]: 'Armado de Equipos',
      [EditionStatus.EXECUTION]: 'Ejecución',
      [EditionStatus.CLOSING]: 'En cierre',
      [EditionStatus.FINISHED]: 'Finalizada',
      [EditionStatus.ARCHIVED]: 'Archivada',
    };

    dto.statusLabel = statusLabels[edition.status];

    return dto;
  }
}

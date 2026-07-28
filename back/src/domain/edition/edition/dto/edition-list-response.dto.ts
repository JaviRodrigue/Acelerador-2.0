import { ApiProperty } from '@nestjs/swagger';
import { Edition } from '../entities/edition.entity';
import { EditionStatus } from '../../../../database/enums';

export class EditionListItemDto {
  @ApiProperty({ description: 'Edition ID', example: 'uuid' })
  id: string;

  @ApiProperty({ description: 'Edition name', example: 'Edición 2026' })
  name: string;

  @ApiProperty({
    description: 'Edition status',
    enum: EditionStatus,
    example: EditionStatus.EXECUTION,
  })
  status: EditionStatus;

  @ApiProperty({ description: 'Start date', example: '2026-03-01' })
  startDate: string;

  @ApiProperty({
    description: 'Year extracted from start date',
    example: 2026,
    nullable: true,
  })
  year: number | null;

  @ApiProperty({ description: 'Total teams in edition', example: 5 })
  totalTeams: number;

  static from(edition: Edition, teamCount?: number): EditionListItemDto {
    const dto = new EditionListItemDto();
    dto.id = edition?.id ?? null;
    dto.name = edition?.name ?? null;
    dto.status = edition?.status ?? null;
    dto.startDate = edition?.startDate ?? null;
    dto.year = edition?.startDate
      ? new Date(edition.startDate).getFullYear()
      : null;
    dto.totalTeams = teamCount ?? 0;
    return dto;
  }
}

export class PaginatedEditionResponseDto {
  @ApiProperty({ type: [EditionListItemDto], description: 'List of editions' })
  data: EditionListItemDto[];

  @ApiProperty({ description: 'Total number of editions', example: 50 })
  total: number;

  @ApiProperty({ description: 'Current page', example: 1 })
  page: number;

  @ApiProperty({ description: 'Items per page', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Total pages', example: 5 })
  totalPages: number;
}

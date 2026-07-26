export class PaginatedTeamResponseDto {
  data: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;

  static from(
    data: any[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedTeamResponseDto {
    const dto = new PaginatedTeamResponseDto();
    dto.data = data;
    dto.total = total;
    dto.page = page;
    dto.limit = limit;
    dto.totalPages = Math.ceil(total / limit);
    return dto;
  }
}

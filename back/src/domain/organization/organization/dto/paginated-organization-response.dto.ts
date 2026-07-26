export class PaginatedOrganizationResponseDto {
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
  ): PaginatedOrganizationResponseDto {
    const dto = new PaginatedOrganizationResponseDto();
    dto.data = data;
    dto.total = total;
    dto.page = page;
    dto.limit = limit;
    dto.totalPages = Math.ceil(total / limit);
    return dto;
  }
}

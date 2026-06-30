import { UserFilterResponseDto } from './user-filter-response.dto';

export class PaginatedUsersResponseDto {
  data: UserFilterResponseDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;

  static from(
    data: UserFilterResponseDto[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedUsersResponseDto {
    const dto = new PaginatedUsersResponseDto();
    dto.data = data;
    dto.total = total;
    dto.page = page;
    dto.limit = limit;
    dto.totalPages = Math.ceil(total / limit);
    return dto;
  }
}

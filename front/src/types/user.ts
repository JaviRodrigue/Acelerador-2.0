export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  active: boolean;
  roles: { role: { name: string } }[];
  createdAt: string;
  team?: {
    id: string;
    name: string;
  } | null;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  PARTICIPANT = 'PARTICIPANT',
  MENTOR = 'MENTOR',
  NGO_MANAGER = 'NGO_MANAGER',
  COMPANY_MANAGER = 'COMPANY_MANAGER',
  JUDGE = 'JUDGE',
}

export interface FilterUsersQueryDto {
  search?: string;
  role?: UserRole;
  excludeRole?: UserRole;
  active?: boolean;
  page?: number;
  limit?: number;
  editionId?: string;
  teamId?: string;
}

export interface PaginatedUsersResponseDto {
  data: UserFilterResponse[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserFilterResponse {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  active: boolean;
  roles: string[];
  createdAt: string;
  editionStatus?: string;
  editionRole?: string;
  team?: {
    id: string;
    name: string;
  } | null;
}

// Re-export for backwards compatibility
export type PaginatedUserFilterResponse = PaginatedUsersResponseDto;

export interface CreateUserDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: UserRole;
}


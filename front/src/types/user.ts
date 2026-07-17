export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  active: boolean;
  roles: { role: { name: string } }[];
  createdAt: string;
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
}

export interface PaginatedUsersResponse {
  data: UserFilterResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FilterUsersParams {
  search?: string;
  role?: string;
  active?: boolean;
  editionId?: string;
  page?: number;
  limit?: number;
}

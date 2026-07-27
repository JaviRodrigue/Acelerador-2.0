export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
  active: boolean;
  roles: string[];
  organizationId?: string | null;
  createdAt: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  organizationId: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
  pendingApproval?: boolean;
}

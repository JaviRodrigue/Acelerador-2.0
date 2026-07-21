import { User } from '../entities/user.entity';

export class UserFilterResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  active: boolean;
  roles: string[];
  createdAt: Date;
  editionStatus?: string;
  editionRole?: string;

  static from(user: User): UserFilterResponseDto {
    const dto = new UserFilterResponseDto();
    dto.id = user.id;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.fullName = `${user.firstName} ${user.lastName}`;
    dto.email = user.email;
    dto.avatarUrl = user.avatarUrl ?? null;
    dto.active = user.active;
    dto.roles = (user.userRoles ?? [])
      .map((ur) => ur.role?.name ?? '')
      .filter(Boolean);
    dto.createdAt = user.createdAt;
    return dto;
  }
}

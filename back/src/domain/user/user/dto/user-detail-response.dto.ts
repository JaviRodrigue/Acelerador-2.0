import { User } from '../entities/user.entity';

export class UserDetailResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  active: boolean;
  createdAt: Date;
  roles: string[];

  static from(user: User): UserDetailResponseDto {
    const dto = new UserDetailResponseDto();
    dto.id = user.id;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.fullName = `${user.firstName} ${user.lastName}`;
    dto.email = user.email;
    dto.avatarUrl = user.avatarUrl ?? null;
    dto.active = user.active;
    dto.createdAt = user.createdAt;
    dto.roles =
      user.userRoles?.map((ur) => ur.role?.name).filter(Boolean) ?? [];
    return dto;
  }
}

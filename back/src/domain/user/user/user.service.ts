import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FilterUsersQueryDto } from './dto/filter-users-query.dto';
import { UserFilterResponseDto } from './dto/user-filter-response.dto';
import { PaginatedUsersResponseDto } from './dto/paginated-users-response.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.findByEmail(createUserDto.email);

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const password = await bcrypt.hash(createUserDto.password, 10);

    const newUser = this.userRepository.create({
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      email: createUserDto.email.toLowerCase(),
      password,
      avatarUrl: createUserDto.avatarUrl,
    });
    const savedUser = await this.userRepository.save(newUser);

    return this.findOne(savedUser.id);
  }

  async findAll(role?: string): Promise<User[]> {
    const qb = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.userRoles', 'userRoles')
      .leftJoinAndSelect('userRoles.role', 'role');

    if (role) {
      qb.andWhere('role.name = :role', { role });
    }

    return qb.getMany();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .addSelect('user.refreshToken')
      .addSelect('user.refreshTokenExpiresAt')
      .leftJoinAndSelect('user.userRoles', 'userRoles')
      .leftJoinAndSelect('userRoles.role', 'role')
      .leftJoinAndSelect('user.organizationMembers', 'organizationMembers')
      .where('user.id = :id', { id })
      .getOne();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .addSelect('user.refreshToken')
      .addSelect('user.refreshTokenExpiresAt')
      .leftJoinAndSelect('user.userRoles', 'userRoles')
      .leftJoinAndSelect('userRoles.role', 'role')
      .leftJoinAndSelect('user.organizationMembers', 'organizationMembers')
      .where('user.email = :email', { email: email.toLowerCase() })
      .getOne();
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    const updatedUser: Partial<User> = {
      ...user,
      ...updateUserDto,
      email: updateUserDto.email?.toLowerCase() ?? user.email,
    };

    if (updateUserDto.password) {
      updatedUser.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    await this.userRepository.save(updatedUser);

    return this.findOne(id);
  }

  async updateRefreshToken(
    id: string,
    refreshToken: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.userRepository.update(id, {
      refreshToken,
      refreshTokenExpiresAt: expiresAt,
    });
  }

  async findFiltered(
    query: FilterUsersQueryDto,
  ): Promise<PaginatedUsersResponseDto> {
    const { search, role, excludeRole, active, editionId, page = 1, limit = 20 } = query;

    const qb = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.userRoles', 'userRoles')
      .leftJoinAndSelect('userRoles.role', 'role');

    if (search) {
      qb.andWhere(
        '(LOWER(user.first_name) LIKE :search OR LOWER(user.last_name) LIKE :search OR LOWER(user.email) LIKE :search)',
        { search: `%${search.toLowerCase()}%` },
      );
    }

    if (role) {
      qb.andWhere('role.name = :role', { role });
    }

    if (excludeRole) {
      qb.andWhere('role.name != :excludeRole', { excludeRole });
    }

    if (active !== undefined) {
      qb.andWhere('user.active = :active', { active });
    }

    if (editionId) {
      qb.andWhere(
        `(EXISTS (SELECT 1 FROM edition_participants ep WHERE ep.user_id = user.id AND ep.edition_id = :editionId)
          OR EXISTS (SELECT 1 FROM edition_mentors em WHERE em.user_id = user.id AND em.edition_id = :editionId))`,
        { editionId },
      );
    }

    qb.orderBy('user.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [users, total] = await qb.getManyAndCount();

    const data = users.map((u) => UserFilterResponseDto.from(u));

    if (editionId && users.length > 0) {
      const userIds = users.map((u) => u.id);

      const partRows: { user_id: string; status: string }[] =
        await this.userRepository.query(
          `SELECT user_id, status FROM edition_participants WHERE edition_id = $1 AND user_id = ANY($2)`,
          [editionId, userIds],
        );

      const mentorRows: { user_id: string; status: string }[] =
        await this.userRepository.query(
          `SELECT user_id, status FROM edition_mentors WHERE edition_id = $1 AND user_id = ANY($2)`,
          [editionId, userIds],
        );

      const partMap = new Map(partRows.map((r) => [r.user_id, r.status]));
      const mentorMap = new Map(mentorRows.map((r) => [r.user_id, r.status]));

      for (const dto of data) {
        if (partMap.has(dto.id)) {
          dto.editionStatus = partMap.get(dto.id);
          dto.editionRole = 'PARTICIPANT';
        } else if (mentorMap.has(dto.id)) {
          dto.editionStatus = mentorMap.get(dto.id);
          dto.editionRole = 'MENTOR';
        }
      }
    }

    return PaginatedUsersResponseDto.from(data, total, page, limit);
  }
  async remove(id: string): Promise<void> {
    const result = await this.userRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }

  async countByRole(roleName: string): Promise<number> {
    return this.userRepository
      .createQueryBuilder('user')
      .leftJoin('user.userRoles', 'userRoles')
      .leftJoin('userRoles.role', 'role')
      .where('role.name = :roleName', { roleName })
      .getCount();
  }
}

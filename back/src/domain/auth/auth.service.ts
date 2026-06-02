import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { UserRole as UserRoleEnum } from '../../database/enums';
import { Role } from '../user/role/entities/role.entity';
import { User } from '../user/user/entities/user.entity';
import { UserService } from '../user/user/user.service';
import { UserRole as UserRoleEntity } from '../user/user_role/entities/user_role.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(UserRoleEntity)
    private readonly userRoleRepository: Repository<UserRoleEntity>,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.userService.findByEmail(registerDto.email);

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const user = await this.userService.create(registerDto);
    const roleName = registerDto.role ?? UserRoleEnum.PARTICIPANT;
    await this.assignRole(user, roleName);

    const userWithRoles = await this.userService.findOne(user.id);

    return this.buildAuthResponse(userWithRoles);
  }

  async login(loginDto: LoginDto) {
    const user = await this.userService.findByEmail(loginDto.email);

    if (!user || !user.active) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.buildAuthResponse(user);
  }

  async me(userId: string) {
    const user = await this.userService.findOne(userId);
    return this.serializeUser(user);
  }

  private async assignRole(user: User, roleName: UserRoleEnum): Promise<void> {
    let role = await this.roleRepository.findOne({
      where: { name: roleName },
    });

    if (!role) {
      role = await this.roleRepository.save(
        this.roleRepository.create({
          name: roleName,
        }),
      );
    }

    await this.userRoleRepository.save(
      this.userRoleRepository.create({
        userId: user.id,
        roleId: role.id,
      }),
    );
  }

  private buildAuthResponse(user: User) {
    const serializedUser = this.serializeUser(user);
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: serializedUser.roles,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: serializedUser,
    };
  }

  private serializeUser(user: User) {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      avatarUrl: user.avatarUrl,
      active: user.active,
      roles: user.userRoles?.map((userRole) => userRole.role.name) ?? [],
      createdAt: user.createdAt,
    };
  }
}

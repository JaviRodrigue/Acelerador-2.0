import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { In, Repository } from 'typeorm';
import {
  EditionStatus,
  ParticipantStatus,
  UserRole as UserRoleEnum,
} from '../../database/enums';
import { Edition } from '../edition/edition/entities/edition.entity';
import { EditionParticipant } from '../edition/edition_participant/entities/edition_participant.entity';
import { OrganizationMember } from '../organization/organization_member/entities/organization_member.entity';
import { Role } from '../user/role/entities/role.entity';
import { User } from '../user/user/entities/user.entity';
import { UserService } from '../user/user/user.service';
import { UserRole as UserRoleEntity } from '../user/user_role/entities/user_role.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { RefreshJwtPayload } from './interfaces/refresh-jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(UserRoleEntity)
    private readonly userRoleRepository: Repository<UserRoleEntity>,
    @InjectRepository(EditionParticipant)
    private readonly participantRepository: Repository<EditionParticipant>,
    @InjectRepository(OrganizationMember)
    private readonly orgMemberRepository: Repository<OrganizationMember>,
    @InjectRepository(Edition)
    private readonly editionRepository: Repository<Edition>,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.userService.findByEmail(registerDto.email);

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const user = await this.userService.create(registerDto);
    const roleName = registerDto.role ?? UserRoleEnum.PARTICIPANT;
    await this.assignRole(user, roleName);

    let pendingApproval = false;

    if (registerDto.organizationId) {
      const currentEdition = await this.editionRepository.findOne({
        where: {
          status: In([
            EditionStatus.PLANNED,
            EditionStatus.OPEN,
            EditionStatus.TEAM_FORMING,
            EditionStatus.EXECUTION,
            EditionStatus.CLOSING,
          ]),
        },
        order: { createdAt: 'DESC' },
      });

      if (currentEdition) {
        await this.participantRepository.save(
          this.participantRepository.create({
            editionId: currentEdition.id,
            userId: user.id,
            organizationId: registerDto.organizationId,
            status: ParticipantStatus.REGISTERED,
          }),
        );
        pendingApproval = true;
      } else {
        await this.orgMemberRepository.save(
          this.orgMemberRepository.create({
            organizationId: registerDto.organizationId,
            userId: user.id,
            role: 'COLLABORATOR',
          }),
        );
      }
    }

    const userWithRoles = await this.userService.findOne(user.id);

    const authResponse = await this.buildAuthResponse(userWithRoles);
    return { ...authResponse, pendingApproval };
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

    const participant = await this.participantRepository.findOne({
      where: { userId: user.id },
      order: { createdAt: 'DESC' },
    });

    if (
      participant &&
      [ParticipantStatus.REGISTERED, ParticipantStatus.PENDING_VALIDATION, ParticipantStatus.REJECTED].includes(participant.status)
    ) {
      throw new UnauthorizedException(
        'Tu cuenta está pendiente de aprobación por la ONG.',
      );
    }

    return this.buildAuthResponse(user);
  }

  async refresh(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync<RefreshJwtPayload>(
        refreshToken,
        { secret: process.env.JWT_REFRESH_SECRET ?? process.env.JWT_SECRET },
      );

      const user = await this.userService.findOne(payload.sub);

      if (!user || !user.active || !user.refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const isTokenValid = await bcrypt.compare(
        refreshToken,
        user.refreshToken,
      );

      if (!isTokenValid) {
        // Token reuse detected! Invalidate all user sessions.
        await this.userService.updateRefreshToken(user.id, '', new Date(0));
        throw new UnauthorizedException(
          'Token reuse detected. Please login again.',
        );
      }

      if (
        user.refreshTokenExpiresAt &&
        user.refreshTokenExpiresAt < new Date()
      ) {
        throw new UnauthorizedException('Refresh token expired');
      }

      return this.buildAuthResponse(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async me(userId: string) {
    const user = await this.userService.findOne(userId);
    return this.serializeUser(user);
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<{ message: string }> {
    const user = await this.userService.findOne(userId);

    const isCurrentValid = await bcrypt.compare(
      dto.currentPassword,
      user.password,
    );
    if (!isCurrentValid) {
      throw new UnauthorizedException('La contraseña actual es incorrecta');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'La nueva contraseña debe ser diferente a la actual',
      );
    }

    await this.userService.update(userId, { password: dto.newPassword });

    return { message: 'Contraseña actualizada correctamente' };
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

  private async buildAuthResponse(user: User) {
    const serializedUser = this.serializeUser(user);
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: serializedUser.roles,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshPayload: RefreshJwtPayload = {
      sub: user.id,
    };
    const refreshToken = this.jwtService.sign(refreshPayload, {
      secret: process.env.JWT_REFRESH_SECRET ?? process.env.JWT_SECRET,
      expiresIn: '7d',
    });

    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.userService.updateRefreshToken(
      user.id,
      hashedRefreshToken,
      expiresAt,
    );

    return {
      accessToken,
      refreshToken,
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
      organizationId: user.organizationMembers?.[0]?.organizationId ?? null,
      createdAt: user.createdAt,
    };
  }
}

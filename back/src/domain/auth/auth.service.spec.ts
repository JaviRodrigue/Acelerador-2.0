import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user/user.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Role } from '../user/role/entities/role.entity';
import { UserRole as UserRoleEntity } from '../user/user_role/entities/user_role.entity';
import { UserRole as UserRoleEnum } from '../../database/enums';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt');

describe('AuthService', () => {
  let authService: AuthService;
  let userService: UserService;
  let jwtService: JwtService;
  let roleRepository: any;
  let userRoleRepository: any;

  const mockUser = {
    id: 'test-user-id',
    email: 'test@example.com',
    password: 'hashedpassword',
    firstName: 'Test',
    lastName: 'User',
    active: true,
    roles: [UserRoleEnum.PARTICIPANT],
  };

  const mockRegisterDto = {
    email: 'test@example.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User',
    role: UserRoleEnum.PARTICIPANT,
  };

  const mockLoginDto = {
    email: 'test@example.com',
    password: 'password123',
  };

  beforeEach(async () => {
    const mockUserService = {
      findByEmail: jest.fn(),
      create: jest.fn(),
      findOne: jest.fn(),
    };

    const mockJwtService = {
      sign: jest.fn().mockReturnValue('mock-token'),
    };

    const mockRoleRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
    };

    const mockUserRoleRepository = {
      save: jest.fn(),
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: mockUserService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: getRepositoryToken(Role), useValue: mockRoleRepository },
        {
          provide: getRepositoryToken(UserRoleEntity),
          useValue: mockUserRoleRepository,
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    userService = module.get<UserService>(UserService);
    jwtService = module.get<JwtService>(JwtService);
    roleRepository = module.get(getRepositoryToken(Role));
    userRoleRepository = module.get(getRepositoryToken(UserRoleEntity));
  });

  it('should be defined', () => {
    expect(authService).toBeDefined();
  });

  describe('register', () => {
    it('should register a user successfully with default role', async () => {
      // Arrange
      jest.spyOn(userService, 'findByEmail').mockResolvedValue(null);
      jest.spyOn(userService, 'create').mockResolvedValue(mockUser as any);
      jest
        .spyOn(roleRepository, 'findOne')
        .mockResolvedValue({
          id: 'role-id',
          name: UserRoleEnum.PARTICIPANT,
        } as any);
      jest.spyOn(userRoleRepository, 'save').mockResolvedValue({} as any);
      jest.spyOn(userService, 'findOne').mockResolvedValue(mockUser as any);

      // Act
      const result = await authService.register(mockRegisterDto);

      // Assert
      expect(result.accessToken).toBe('mock-token');
      expect(result.user.email).toBe(mockUser.email);
      expect(userService.create).toHaveBeenCalledWith(mockRegisterDto);
      expect(roleRepository.findOne).toHaveBeenCalledWith({
        where: { name: UserRoleEnum.PARTICIPANT },
      });
    });

    it('should register a user successfully with specified role', async () => {
      // Arrange
      const registerDtoWithRole = {
        ...mockRegisterDto,
        role: UserRoleEnum.ADMIN,
      };
      jest.spyOn(userService, 'findByEmail').mockResolvedValue(null);
      jest.spyOn(userService, 'create').mockResolvedValue(mockUser as any);
      jest
        .spyOn(roleRepository, 'findOne')
        .mockResolvedValue({ id: 'role-id', name: UserRoleEnum.ADMIN } as any);
      jest.spyOn(userRoleRepository, 'save').mockResolvedValue({} as any);
      jest.spyOn(userService, 'findOne').mockResolvedValue(mockUser as any);

      // Act
      const result = await authService.register(registerDtoWithRole);

      // Assert
      expect(result.accessToken).toBe('mock-token');
      expect(roleRepository.findOne).toHaveBeenCalledWith({
        where: { name: UserRoleEnum.ADMIN },
      });
    });

    it('should throw ConflictException if user already exists', async () => {
      // Arrange
      jest.spyOn(userService, 'findByEmail').mockResolvedValue(mockUser as any);

      // Act & Assert
      await expect(authService.register(mockRegisterDto)).rejects.toThrow(
        'Email already registered',
      );
    });
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      // Arrange
      jest.spyOn(userService, 'findByEmail').mockResolvedValue(mockUser as any);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);

      // Act
      const result = await authService.login(mockLoginDto);

      // Assert
      expect(result.accessToken).toBe('mock-token');
      expect(result.user.email).toBe(mockUser.email);
    });

    it('should throw UnauthorizedException if user is not found', async () => {
      // Arrange
      jest.spyOn(userService, 'findByEmail').mockResolvedValue(null);

      // Act & Assert
      await expect(authService.login(mockLoginDto)).rejects.toThrow(
        'Invalid credentials',
      );
    });

    it('should throw UnauthorizedException if user is inactive', async () => {
      // Arrange
      jest
        .spyOn(userService, 'findByEmail')
        .mockResolvedValue({ ...mockUser, active: false } as any);

      // Act & Assert
      await expect(authService.login(mockLoginDto)).rejects.toThrow(
        'Invalid credentials',
      );
    });

    it('should throw UnauthorizedException if password is incorrect', async () => {
      // Arrange
      jest.spyOn(userService, 'findByEmail').mockResolvedValue(mockUser as any);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);

      // Act & Assert
      await expect(authService.login(mockLoginDto)).rejects.toThrow(
        'Invalid credentials',
      );
    });
  });

  describe('me', () => {
    it('should return the user profile', async () => {
      // Arrange
      jest.spyOn(userService, 'findOne').mockResolvedValue(mockUser as any);

      // Act
      const result = await authService.me(mockUser.id);

      // Assert
      expect(result.id).toBe(mockUser.id);
      expect(result.email).toBe(mockUser.email);
    });

    it('should throw error if user is not found', async () => {
      // Arrange
      jest.spyOn(userService, 'findOne').mockResolvedValue(null);

      // Act & Assert
      await expect(authService.me('non-existent')).rejects.toThrow();
    });
  });
});

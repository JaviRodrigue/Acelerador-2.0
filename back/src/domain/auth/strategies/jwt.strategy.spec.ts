import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';
import { UserService } from '../../user/user/user.service';
import { UnauthorizedException } from '@nestjs/common';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { AuthenticatedUser } from '../interfaces/authenticated-user.interface';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let userService: UserService;

  const mockPayload: JwtPayload = {
    sub: 'user-id',
    email: 'test@example.com',
    roles: ['PARTICIPANT'],
  };

  beforeEach(async () => {
    const mockUserService = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    userService = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should return user if valid and active', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        active: true,
        userRoles: [{ role: { name: 'PARTICIPANT' } }],
      };
      jest.spyOn(userService, 'findOne').mockResolvedValue(mockUser as any);

      const result = await strategy.validate(mockPayload);

      expect(result).toEqual({
        id: 'user-id',
        email: 'test@example.com',
        roles: ['PARTICIPANT'],
      });
      expect(userService.findOne).toHaveBeenCalledWith('user-id');
    });

    it('should throw UnauthorizedException if user is inactive', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        active: false,
      };
      jest.spyOn(userService, 'findOne').mockResolvedValue(mockUser as any);

      await expect(strategy.validate(mockPayload)).rejects.toThrow(
        new UnauthorizedException('Inactive user'),
      );
    });

    it('should throw error if user is not found', async () => {
      jest.spyOn(userService, 'findOne').mockResolvedValue(null);

      await expect(strategy.validate(mockPayload)).rejects.toThrow();
    });
  });
});

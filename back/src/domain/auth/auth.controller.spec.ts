import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthenticatedUser } from './interfaces/authenticated-user.interface';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const mockAuthService = {
      register: jest.fn(),
      login: jest.fn(),
      me: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should call authService.register', async () => {
      const dto: RegisterDto = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };
      const result = { accessToken: 'token', user: { id: '1' } };
      jest.spyOn(authService, 'register').mockResolvedValue(result as any);

      expect(await controller.register(dto)).toBe(result);
      expect(authService.register).toHaveBeenCalledWith(dto);
    });
  });

  describe('login', () => {
    it('should call authService.login', async () => {
      const dto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };
      const result = { accessToken: 'token', user: { id: '1' } };
      jest.spyOn(authService, 'login').mockResolvedValue(result as any);

      expect(await controller.login(dto)).toBe(result);
      expect(authService.login).toHaveBeenCalledWith(dto);
    });
  });

  describe('me', () => {
    it('should call authService.me', async () => {
      const userId = 'user-id';
      const mockUser: AuthenticatedUser = {
        id: userId,
        email: 'test@example.com',
        roles: [],
      };
      const mockRequest = { user: mockUser } as any;
      const result = { id: userId, email: 'test@example.com' };
      jest.spyOn(authService, 'me').mockResolvedValue(result as any);

      expect(await controller.me(mockRequest)).toBe(result);
      expect(authService.me).toHaveBeenCalledWith(userId);
    });
  });
});

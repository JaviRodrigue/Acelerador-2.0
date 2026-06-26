import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { UnauthorizedException } from '@nestjs/common';
import { UserRole } from '../../../database/enums';

describe('OrganizationController (Integration)', () => {
  let app: INestApplication;
  let service: OrganizationService;

  const mockOrganization = {
    id: 'uuid-1',
    name: 'Test Org',
    type: 'NGO',
    description: 'Test Description',
    active: true,
    createdAt: new Date(),
  } as Organization;

  const mockRepository = {
    create: jest.fn().mockImplementation((dto) => ({
      ...dto,
      id: 'uuid-1',
      createdAt: new Date(),
    })),
    save: jest.fn().mockResolvedValue(mockOrganization),
    find: jest.fn().mockResolvedValue([mockOrganization]),
    findOne: jest.fn().mockResolvedValue(mockOrganization),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrganizationController],
      providers: [
        OrganizationService,
        {
          provide: getRepositoryToken(Organization),
          useValue: mockRepository,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();

    service = module.get<OrganizationService>(OrganizationService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /organization', () => {
    it('should return 201 if user is ADMIN', async () => {
      // Mocking the guards to simulate an ADMIN user
      jest.spyOn(JwtAuthGuard.prototype, 'canActivate').mockResolvedValue(true);
      jest
        .spyOn(RolesGuard.prototype, 'canActivate')
        .mockImplementation((context) => {
          const req = context.switchToHttp().getRequest();
          req.user = { roles: [UserRole.ADMIN] };
          return true;
        });

      const response = await request(app.getHttpServer())
        .post('/organization')
        .send({ name: 'New NGO', type: 'NGO' });

      expect(response.status).toBe(HttpStatus.CREATED);
      expect(response.body.name).toBe('Test Org');
    });

    it('should return 403 if user is PARTICIPANT', async () => {
      // Mocking the guards to simulate a PARTICIPANT user
      jest.spyOn(JwtAuthGuard.prototype, 'canActivate').mockResolvedValue(true);
      jest
        .spyOn(RolesGuard.prototype, 'canActivate')
        .mockImplementation((context) => {
          const req = context.switchToHttp().getRequest();
          req.user = { roles: [UserRole.PARTICIPANT] };
          return false; // RolesGuard returns false for PARTICIPANT
        });

      const response = await request(app.getHttpServer())
        .post('/organization')
        .send({ name: 'New NGO', type: 'NGO' });

      expect(response.status).toBe(HttpStatus.FORBIDDEN);
    });

    it('should return 401 if user is not authenticated', async () => {
      // Mocking JwtAuthGuard to fail
      jest
        .spyOn(JwtAuthGuard.prototype, 'canActivate')
        .mockRejectedValue(new UnauthorizedException());

      const response = await request(app.getHttpServer())
        .post('/organization')
        .send({ name: 'New NGO', type: 'NGO' });

      expect(response.status).toBe(HttpStatus.UNAUTHORIZED);
    });

    it('should return 400 if payload is invalid', async () => {
      // Mocking guards to pass
      jest.spyOn(JwtAuthGuard.prototype, 'canActivate').mockResolvedValue(true);
      jest
        .spyOn(RolesGuard.prototype, 'canActivate')
        .mockImplementation((context) => {
          const req = context.switchToHttp().getRequest();
          req.user = { roles: [UserRole.ADMIN] };
          return true;
        });

      // Sending invalid payload (missing name)
      const response = await request(app.getHttpServer())
        .post('/organization')
        .send({ type: 'NGO' });

      expect(response.status).toBe(HttpStatus.BAD_REQUEST);
    });
  });
});

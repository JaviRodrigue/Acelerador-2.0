import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { UserRole } from '../src/database/enums';
import { randomUUID } from 'crypto';

describe('Auth (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  }, 30000);

  afterAll(async () => {
    await app.close();
  }, 30000);

  describe('/auth (e2e)', () => {
    it('should complete the happy path: register -> login -> me', async () => {
      const suffix = Date.now();
      const registerDto = {
        email: `e2e-test-${suffix}@example.com`,
        password: 'password123',
        firstName: 'E2E',
        lastName: 'Tester',
        role: UserRole.PARTICIPANT,
      };

      const loginDto = {
        email: registerDto.email,
        password: 'password123',
      };

      // 1. Register
      const registerResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(201);

      expect(registerResponse.body.user.email).toBe(registerDto.email);
      const accessToken = registerResponse.body.accessToken;
      expect(accessToken).toBeDefined();

      // 2. Login
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(201);

      expect(loginResponse.body.accessToken).toBeDefined();
      const loginToken = loginResponse.body.accessToken;

      // 3. Me
      const meResponse = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${loginToken}`)
        .expect(200);

      expect(meResponse.body.email).toBe(registerDto.email);
      expect(meResponse.body.id).toBeDefined();
    }, 30000);

    it('should fail if registration email is already taken', async () => {
      const suffix = Date.now();
      const registerDto = {
        email: `e2e-test-${suffix}@example.com`,
        password: 'password123',
        firstName: 'E2E',
        lastName: 'Tester',
        role: UserRole.PARTICIPANT,
      };

      // Arrange: register the first time
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(201);

      // Act & Assert: register again with same email
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(409);
    }, 30000);

    it('should fail login with wrong password', async () => {
      const suffix = Date.now();
      const registerDto = {
        email: `e2e-test-${suffix}@example.com`,
        password: 'password123',
        firstName: 'E2E',
        lastName: 'Tester',
        role: UserRole.PARTICIPANT,
      };

      // Arrange: register first
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(201);

      // Act & Assert: login with wrong password
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: registerDto.email,
          password: 'wrongpassword',
        })
        .expect(401);
    }, 30000);

    it('should fail to access protected route without token', async () => {
      await request(app.getHttpServer()).get('/auth/me').expect(401);
    }, 30000);
  });
});

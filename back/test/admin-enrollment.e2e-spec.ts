import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { UserRole } from '../src/database/enums';
import { randomUUID } from 'crypto';

describe('Admin Enrollment (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let organizationId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // 1. Register an Admin
    const adminEmail = `admin-${randomUUID()}@example.com`;
    const adminRegisterDto = {
      email: adminEmail,
      password: 'adminpassword123',
      firstName: 'Admin',
      lastName: 'Tester',
      role: UserRole.ADMIN,
    };

    await request(app.getHttpServer())
      .post('/auth/register')
      .send(adminRegisterDto)
      .expect(201);

    // 2. Login as Admin
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: adminRegisterDto.email,
        password: adminRegisterDto.password,
      })
      .expect(201);

    adminToken = loginResponse.body.accessToken;

    // 3. Create an Organization
    const orgResponse = await request(app.getHttpServer())
      .post('/organization')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test NGO',
        type: 'NGO',
        description: 'Test Organization for E2E',
      })
      .expect(201);

    organizationId = orgResponse.body.id;
  }, 30000);

  afterAll(async () => {
    await app.close();
  }, 30000);

  describe('/admin/enroll-mentor (e2e)', () => {
    it('should successfully enroll a new mentor', async () => {
      const enrollMentorDto = {
        firstName: 'Mentor',
        lastName: 'User',
        email: `mentor-${randomUUID()}@example.com`,
        phone: '123456789',
        jobTitle: 'Software Engineer',
        organizationId: organizationId,
        password: 'mentorpassword123',
      };

      const response = await request(app.getHttpServer())
        .post('/admin/enroll-mentor')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(enrollMentorDto)
        .expect(201);

      expect(response.body.email).toBe(enrollMentorDto.email);
      expect(response.body.firstName).toBe(enrollMentorDto.firstName);
    }, 30000);

    it('should fail if the email is already taken', async () => {
      const email = `duplicate-${randomUUID()}@example.com`;
      const enrollMentorDto = {
        firstName: 'Mentor',
        lastName: 'User',
        email: email,
        phone: '123456789',
        jobTitle: 'Software Engineer',
        organizationId: organizationId,
        password: 'mentorpassword123',
      };

      // First enrollment
      await request(app.getHttpServer())
        .post('/admin/enroll-mentor')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(enrollMentorDto)
        .expect(201);

      // Second enrollment (duplicate)
      await request(app.getHttpServer())
        .post('/admin/enroll-mentor')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(enrollMentorDto)
        .expect(409);
    }, 30000);

    it('should fail if the organization does not exist', async () => {
      const enrollMentorDto = {
        firstName: 'Mentor',
        lastName: 'User',
        email: `another-email-${randomUUID()}@example.com`,
        phone: '123456789',
        jobTitle: 'Software Engineer',
        organizationId: '00000000-0000-0000-0000-000000000000',
        password: 'mentorpassword123',
      };

      await request(app.getHttpServer())
        .post('/admin/enroll-mentor')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(enrollMentorDto)
        .expect(404);
    }, 30000);
  });
});

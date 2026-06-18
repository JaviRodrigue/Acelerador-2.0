# Task List: Comprehensive Testing Suite for Auth Module

## 1. Infrastructure & Setup

- [x] [TASK-01] Configure Jest for the project (if not already optimized) and ensure `@nestjs/testing` and `supertest` are available.
- [x] [TASK-02] Set up SQLite in-memory configuration for E2E testing to ensure isolation and speed.

## 2. Unit Testing (Isolation)

- [ ] [TASK-03] Implement `AuthService` unit tests:
  - [ ] `register()`: Success (default role), Success (specified role), Failure (conflict).
  - [ ] `login()`: Success, Failure (invalid email), Failure (inactive user), Failure (wrong password).
  - [ ] `me()`: Success.
- [ ] [TASK-04] Implement `AuthController` unit tests:
  - [ ] Verify routing calls to `AuthService`.
- [ ] [TASK-05] Implement `JwtStrategy` unit tests:
  - [ ] `validate()`: Success (active user), Failure (inactive user), Failure (not found).
- [ ] [TASK-06] Implement `JwtAuthGuard` unit tests.

## 3. E2E Testing (Integration)

- [ ] [TASK-07] Implement the "Happy Path" E2E flow:
  - [ ] `POST /auth/register` $\rightarrow$ `POST /auth/login` $\rightarrow$ `GET /auth/me`.
- [ ] [TASK-08] Implement "Sad Path" E2E tests:
  - [ ] Duplicate registration attempt.
  - [ ] Unauthorized login attempt.
  - [ ] Accessing protected routes without token.

## 4. Verification & Cleanup

- [ ] [TASK-09] Run all tests and verify coverage report.
- [ ] [TASK-10] Refactor and cleanup any duplicated test data/fixtures.

# Specification: Comprehensive Testing Suite for Auth Module

## 1. Overview

This document specifies the testing requirements for the `auth` module to ensure high coverage of business logic, security guards, and API endpoints.

## 2. Testing Layers

### 2.1 Unit Tests (Logic Focus)

**Goal**: Test individual components in isolation by mocking all external dependencies.

#### A. `AuthService`

- **Dependencies to Mock**: `UserService`, `JwtService`, `Repository<Role>`, `Repository<UserRoleEntity>`.
- **Test Scenarios**:
  - `register()`:
    - `[SUCCESS]` User creation with valid `RegisterDto` and default role (`PARTICIPANT`).
    - `[SUCCESS]` User creation with a specific `role` provided in `RegisterDto`.
    - `[FAILURE]` Throw `ConflictException` if `userService.findByEmail` returns an existing user.
    - `[FAILURE]` Handle failures in `assignRole` (e.g., role not found/creation fails).
  - `login()`:
    - `[SUCCESS]` Return `accessToken` and `user` object for valid email/password.
    - `[FAILURE]` Throw `UnauthorizedException` if user is not found by email.
    - `[FAILURE]` Throw `UnauthorizedException` if user is inactive (`user.active === false`).
    - `[FAILURE]` Throw `UnauthorizedException` if `bcrypt.compare` returns `false`.
  - `me()`:
    - `[SUCCESS]` Return serialized user object for a valid `userId`.
    - `[FAILURE]` Handle `userService.findOne` returning null/undefined.

#### B. `AuthController`

- **Dependencies to Mock**: `AuthService`.
- **Test Scenarios**:
  - `register()`: Verify it calls `authService.register` and returns the result.
  - `login()`: Verify it calls `authService.login` and returns the result.
  - `me()`: Verify it calls `authService.me` with the ID from the request user.

#### C. `JwtStrategy`

- **Dependencies to Mock**: `UserService`.
- **Test Scenarios**:
  - `validate()`:
    - `[SUCCESS]` Return user object if payload is valid and user is active.
    - `[FAILURE]` Throw `UnauthorizedException` if user is inactive.
    - `[FAILURE]` Throw error if user is not found in database.

#### D. `JwtAuthGuard`

- **Dependencies to Mock**: `JwtStrategy` (or the underlying passport logic).
- **Test Scenarios**:
  - `canActivate()`:
    - `[SUCCESS]` Return `true` for valid JWT.
    - `[FAILURE]` Return `false` (or throw) for missing/invalid token.

### 2.2 E2E Tests (Integration Focus)

**Goal**: Test the full request-response cycle using `supertest`.

- **Environment**: Dedicated test database (in-memory SQLite or dedicated Docker container).
- **Test Scenarios (The "Happy Path" Flow)**:
  1. **Register**: `POST /auth/register` with new user details.
     - Expect `201 Created`.
  2. **Login**: `POST /auth/login` with registered user credentials.
     - Expect `201 Created` + `accessToken`.
  3. **Access Protected Resource**: `GET /auth/me` using the `accessToken` in `Authorization: Bearer <token>` header.
     - Expect `200 OK` + user data matching the registered user.
- **Test Scenarios (The "Sad Paths")**:
  - `POST /auth/register` with duplicate email -> `409 Conflict`.
  - `POST /auth/login` with wrong password -> `401 Unauthorized`.
  - `GET /auth/me` without token -> `401 Unauthorized`.

## 3. Mocking Strategy

| Component              | Mocking Method                                     |
| :--------------------- | :------------------------------------------------- |
| `UserService`          | NestJS `jest.mock()` or `jest.spyOn()`             |
| `JwtService`           | NestJS `jest.mock()` to return controlled tokens   |
| `TypeORM Repositories` | Mocking `.findOne()`, `.save()`, `.create()`       |
| `bcrypt`               | `jest.mock('bcrypt')` to control `compare` results |

## 4. Test Data (Fixtures)

- **`testUser`**: `{ id: 'uuid-1', email: 'test@example.com', password: 'hashed_password', firstName: 'Test', lastName: 'User', active: true, roles: ['PARTICIPANT'] }`
- **`loginDto`**: `{ email: 'test@example.com', password: 'password123' }`
- **`registerDto`**: `{ email: 'test@example.com', password: 'password123', firstName: 'Test', lastName: 'User', role: 'PARTICIPANT' }`

## 5. Infrastructure Requirements

- `jest`, `@nestjs/testing`, `supertest`.
- Database: SQLite (in-memory) for E2E to ensure speed and isolation.

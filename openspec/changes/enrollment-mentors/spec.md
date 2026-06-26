# Specification: Mentor Enrollment (Backend Only)

## Scope

This specification covers ONLY the backend implementation for the mentor enrollment feature.

## API Design

### `POST /admin/enroll-mentor`

**Description**: Registers a new user as an employee of an organization and marks them as a potential mentor.

**Request Body (`EnrollMentorDto`)**:

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `firstName` | `string` | Yes | User's first name |
| `lastName` | `string` | Yes | User's last name |
| `email` | `string` | Yes | Unique email address |
| `phone` | `string` | Yes | Contact phone number |
| `jobTitle` | `string` | Yes | Position within the organization |
| `organizationId` | `string` | Yes | UUID of the organization to join |
| `password` | `string` | Yes | Initial password for the user |

**Responses**:

- `201 Created`: User and Organization Member successfully created. Returns the created `User` (without password).
- `400 Bad Request`: Validation error (e.g., invalid email, missing fields).
- `403 Forbidden`:
  - If an `ONG Admin` tries to enroll a user in an organization they do not belong to.
- `409 Conflict`: User with this email already exists.

## Implementation Details

### 1. Security & Authorization

- **Guards**: `JwtAuthGuard` and `RolesGuard`.
- **Access Control**:
  - If `user.role === UserRole.ADMIN` (SuperAdmin): Allow any `organizationId`.
  - If `user.role === UserRole.ONG_ADMIN` (or equivalent role for org admins):
    - Check if `user.organization_id === request.body.organizationId`.
    - If not, throw `ForbiddenException`.

### 2. Service Logic (`AdminService.enrollMentor`)

The operation MUST be wrapped in a **database transaction** to ensure atomicity.

**Steps within transaction**:

1. **Check Existence**: Verify if a user with the provided `email` already exists. If so, throw `ConflictException`.
2. **Create User**:
    - Hash the `password` using `bcrypt`.
    - Create a new `User` entity with `firstName`, `lastName`, `email`, `phone`, and `jobTitle`.
    - Set initial roles/metadata to indicate "Mentor Eligibility".
3. **Create Organization Member**:
    - Create a new `OrganizationMember` entity linking the `userId` and the `organizationId`.
4. **Commit**: If all steps succeed, commit the transaction.

### 3. Data Models (Entities Involved)

- `User`: To store credentials and personal info.
- `OrganizationMember`: To establish the link between the `User` and the `Organization`.
- `Organization`: To validate the existence of the target organization.

## Technical Constraints

- **Transaction Manager**: Use `DataSource.transaction()` or `EntityManager`.
- **Password Hashing**: Use `bcrypt` with a salt round of 10.
- **Error Handling**: Use standard NestJS `HttpException` subclasses.

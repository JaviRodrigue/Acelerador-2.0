# Implementation Tasks: Mentor Enrollment

## Phase: Apply

- [ ] **Task 1: Create `EnrollMentorDto`**
  - Path: `back/src/domain/admin/dto/enroll-mentor.dto.ts`
  - Content: `firstName`, `lastName`, `email`, `phone`, `jobTitle`, `organizationId`, `password`.
  - Validation: Use `class-validator` (email, isNotEmpty, isUUID, etc.).

- [ ] **Task 2: Implement `AdminService.enrollMentor`**
  - Path: `back/src/domain/admin/admin.service.ts`
  - Requirements:
    - Use `DataSource.transaction` for atomicity.
    - Hash `password` using `bcrypt`.
    - Create `User` with `UserRole.MENTOR`.
    - Create `OrganizationMember` linking user to `organizationId`.
    - Error handling: `ConflictException` if email exists, `NotFoundException` if org doesn't exist.

- [ ] **Task 3: Implement `AdminController.enrollMentor`**
  - Path: `back/src/domain/admin/admin.controller.ts`
  - Requirements:
    - `@Post('enroll-mentor')`.
    - Apply `JwtAuthGuard` and `RolesGuard`.
    - Authorization logic:
      - If user is `ADMIN`, allow any `organizationId`.
      - If user is `NGO_MANAGER`, verify `request.user.organization_id === dto.organizationId`.
    - Return `201 Created` with the user data (minus password).

- [ ] **Task 4: Verification**
  - Verify via manual testing (e.g., `curl` or Postman) or create a basic integration test in `back/test/`.

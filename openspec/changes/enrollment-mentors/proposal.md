# Proposal: Mentor Enrollment via Organization

## Goal

Enable SuperAdmins and ONG Admins to directly enroll employees as mentors, streamlining the onboarding process for the program.

## Business Rules

- **Actors**:
  - `SuperAdmin`: Can enroll anyone in any organization.
  - `ONG Admin`: Can only enroll employees belonging to their own organization.
- **Onboarding Method**: Direct registration. The administrator provides the credentials, and the user is immediately ready to be assigned to tasks/editions.
- **User Profile**: Inscribed users are automatically designated as eligible for Mentor roles.
- **Data Requirements**:
  - Full Name (First and Last)
  - Email (Unique)
  - Phone Number
  - Job Title/Position
  - Organization ID (to link them to the correct ONG)

## Technical Scope

### Backend (NestJS)

- **New Endpoint**: `POST /admin/enroll-mentor` (or `POST /organization/enroll-mentor` depending on final architecture).
- **New DTO**: `EnrollMentorDto` containing the required fields.
- **Service Logic**:
  - A transaction that:
        1. Creates the `User` record.
        2. Creates the `OrganizationMember` record.
        3. Assigns appropriate roles/metadata for mentor eligibility.
- **Security**:
  - `JwtAuthGuard` + `RolesGuard`.
  - Logic to ensure `ONG Admin` only enrolls into their own `organization_id`.

### Frontend (React)

- **Admin Form**: A dedicated form in the Admin Dashboard to collect employee data.
- **Validation**: Client-side validation for email format, required fields, etc.
- **Success/Error Feedback**: Clear UI messages for successful enrollment or duplicate email errors.

## Non-Goals

- Email invitation/confirmation flow (user is created directly).
- Advanced profile management (this is just the entry point).
- Bulk CSV upload (initial implementation will be single enrollment).

## Risks & Mitigations

- **Duplicate Emails**: Mitigated by unique constraint in the database and clear error handling.
- **Security Breach**: Mitigated by strict ownership checks (ONG Admin cannot touch other orgs).

# Backend vs Frontend Coverage

## 1. Auth

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /auth/register` | ✅ | `Register.tsx` |
| `POST /auth/login` | ✅ | `Login.tsx` |
| `POST /auth/refresh` | ✅ | `auth.service.ts` |
| `GET /auth/me` | ✅ | `useAuth()` hook |

## 2. Users

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /user` | ✅ | ❌ |
| `GET /user` | ✅ | ❌ |
| `GET /user/filter` | ✅ | ❌ |
| `GET /user/:id` | ✅ | ❌ |
| `PATCH /user/:id` | ✅ | ❌ |
| `PATCH /user/:id/deactivate` | ✅ | ❌ |
| `DELETE /user/:id` | ✅ | ❌ |

## 3. Roles

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /role` | ✅ | ❌ |
| `GET /role` | ✅ | ❌ |
| `GET /role/:id` | ✅ | ❌ |
| `PATCH /role/:id` | ✅ | ❌ |
| `DELETE /role/:id` | ✅ | ❌ |

## 4. User-Role

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /user-role` | ✅ | ❌ |
| `GET /user-role` | ✅ | ❌ |
| `GET /user-role/:id` | ✅ | ❌ |
| `PATCH /user-role/:id` | ✅ | ❌ |
| `DELETE /user-role/:id` | ✅ | ❌ |

## 5. Editions

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /edition` | ✅ | `EditionManagePage.tsx` (General tab) |
| `GET /edition` | ✅ | `api/editions.service.ts` |
| `GET /edition/current` | ✅ | `EdicionesPage.tsx` (hero card) |
| `GET /edition/history` | ✅ | `EdicionesPage.tsx` (listado paginado) |
| `GET /edition/:id` | ✅ | `EditionManagePage.tsx` |
| `PATCH /edition/:id` | ✅ | `EditionManagePage.tsx` |
| `DELETE /edition/:id` | ✅ | `EdicionesPage.tsx` (menu) |

## 6. Edition Participants

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /edition-participant` | ✅ | `EditionManagePage.tsx` (Participantes tab) |
| `GET /edition-participant` | ✅ | `EditionManagePage.tsx` |
| `GET /edition-participant/my-status` | ✅ | ❌ |
| `GET /edition-participant/:id` | ✅ | ❌ |
| `PATCH /edition-participant/:id` | ✅ | ❌ |
| `DELETE /edition-participant/:id` | ✅ | `EditionManagePage.tsx` |

## 7. Edition Mentors

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /edition-mentor` | ✅ | `EditionManagePage.tsx` (Mentores tab) |
| `GET /edition-mentor` | ✅ | `EditionManagePage.tsx` |
| `GET /edition-mentor/:id` | ✅ | ❌ |
| `PATCH /edition-mentor/:id` | ✅ | ❌ |
| `DELETE /edition-mentor/:id` | ✅ | ❌ |

## 8. Milestones

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /milestone` | ✅ | `EditionManagePage.tsx` (Hitos tab) |
| `GET /milestone` | ✅ | ❌ |
| `GET /milestone/edition/:editionId` | ✅ | `EditionManagePage.tsx` |
| `GET /milestone/edition/:editionId/hitos` | ✅ | ❌ |
| `GET /milestone/edition/:editionId/entregas` | ✅ | ❌ |
| `GET /milestone/:id` | ✅ | ❌ |
| `PATCH /milestone/:id` | ✅ | ❌ |
| `DELETE /milestone/:id` | ✅ | ❌ |

## 9. Teams

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /team` | ✅ | ❌ |
| `GET /team` | ✅ | `EquiposPage.tsx` (admin) |
| `GET /team/active` | ✅ | ❌ |
| `GET /team/mine` | ✅ | `EquiposPage.tsx` (participante) |
| `GET /team/:id` | ✅ | ❌ |
| `GET /team/:id/project` | ✅ | ❌ |
| `PATCH /team/:id` | ✅ | ❌ |
| `PATCH /team/:id/status` | ✅ (MENTOR) | ❌ |
| `DELETE /team/:id` | ✅ | ❌ |
| `POST /team/assign-participant` | ✅ | ❌ |
| `POST /team/assign-mentor` | ✅ | ❌ |
| `POST /team/remove-participant` | ✅ | ❌ |
| `POST /team/remove-mentor` | ✅ | ❌ |

## 10. Team Mentor

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /team-mentor` | ✅ | ❌ |
| `GET /team-mentor` | ✅ | ❌ |
| `GET /team-mentor/:id` | ✅ | ❌ |
| `PATCH /team-mentor/:id` | ✅ | ❌ |
| `DELETE /team-mentor/:id` | ✅ | ❌ |

## 11. Team Participant

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /team-participant` | ✅ | ❌ |
| `GET /team-participant` | ✅ | ❌ |
| `GET /team-participant/:id` | ✅ | ❌ |
| `PATCH /team-participant/:id` | ✅ | ❌ |
| `DELETE /team-participant/:id` | ✅ | ❌ |

## 12. Projects

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /project` | ✅ | `EditionManagePage.tsx` (Proyectos tab) |
| `GET /project` | ✅ | `EditionManagePage.tsx` |
| `GET /project/final` | ✅ | ❌ |
| `GET /project/:id` | ✅ | ❌ |
| `PATCH /project/:id` | ✅ | ❌ |
| `DELETE /project/:id` | ✅ | ❌ |
| `POST /project/:id/assign` | ✅ | ❌ |

## 13. Followups

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /followup` | ✅ | ❌ |
| `GET /followup` | ✅ | ❌ |
| `GET /followup/:id` | ✅ | ❌ |
| `PATCH /followup/:id` | ✅ | ❌ |
| `DELETE /followup/:id` | ✅ | ❌ |
| `POST /followup/observation` | ✅ (MENTOR) | ❌ |

## 14. Evaluations

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /evaluation` | ✅ | ❌ |
| `GET /evaluation` | ✅ | ❌ |
| `GET /evaluation/:id` | ✅ | ❌ |
| `PATCH /evaluation/:id` | ✅ | ❌ |
| `DELETE /evaluation/:id` | ✅ | ❌ |

## 15. Certificates

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /certificate` | ✅ | ❌ |
| `GET /certificate` | ✅ | ❌ |
| `GET /certificate/mine` | ✅ | ❌ |
| `GET /certificate/:id` | ✅ | ❌ |
| `PATCH /certificate/:id` | ✅ | ❌ |
| `DELETE /certificate/:id` | ✅ | ❌ |

## 16. Organizations

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /organization` | ✅ | `ONGsPage.tsx` |
| `GET /organization` | ✅ | `ONGsPage.tsx` |
| `GET /organization/:id` | ✅ | `ONGsPage.tsx` (detail dialog) |
| `PATCH /organization/:id` | ✅ | ❌ |
| `DELETE /organization/:id` | ✅ | ❌ |

## 17. Organization Members

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `POST /organization-member` | ✅ | ❌ |
| `GET /organization-member` | ✅ | ❌ |
| `GET /organization-member/:id` | ✅ | ❌ |
| `PATCH /organization-member/:id` | ✅ | ❌ |
| `DELETE /organization-member/:id` | ✅ | ❌ |
| `POST /organization-member/associate` | ✅ | ❌ |

## 18. Admin

| Endpoint | Backend | Frontend |
|----------|---------|----------|
| `GET /admin/team-progress` | ✅ | `DashboardPage.tsx` |
| `GET /admin/mentor-alerts` | ✅ | `DashboardPage.tsx` |
| `GET /admin/user-participation` | ✅ | `DashboardPage.tsx` |
| `POST /admin/enroll-mentor` | ✅ | ❌ |

---

## Summary

| Metric | Count |
|--------|-------|
| Total backend endpoints | ~80 |
| Consumed in frontend | ~20 |
| Missing frontend | ~60 |

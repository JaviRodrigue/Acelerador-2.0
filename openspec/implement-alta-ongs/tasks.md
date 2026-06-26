# Implementation Tasks: Implementar Alta de ONGs (Admin)

## 1. Implementación de Seguridad

- [ ] Aplicar `@UseGuards(JwtAuthGuard, RolesGuard)` al controlador `OrganizationController`.
- [ ] Aplicar el decorador `@Roles(UserRoleEnum.ADMIN)` al método `create` en `OrganizationController`.
- [ ] Asegurar que se importa el `UserRoleEnum` correcto para evitar errores de tipado.

## 2. Pruebas Unitarias

- [ ] Crear/actualizar `back/src/domain/organization/organization.service.spec.ts`.
- [ ] Verificar que `create` llama correctamente al método `create` y `save` del repositorio.

## 3. Pruebas de Integración (Controlador)

- [ ] Crear/actualizar `back/src/domain/organization/organization.controller.spec.ts` (o un archivo de test de integración).
- [ ] Test: Crear ONG con usuario `ADMIN` (Esperado: `201 Created`).
- [ ] Test: Crear ONG con usuario `PARTICIPANT` (Esperado: `403 Forbidden`).
- [ ] Test: Crear ONG sin autenticación (Esperado: `401 Unauthorized`).
- [ ] Test: Crear ONG con payload inválido (Esperado: `400 Bad Request`).

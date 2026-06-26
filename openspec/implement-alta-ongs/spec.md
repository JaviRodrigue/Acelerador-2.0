# Specification: Implementar Alta de ONGs (Admin)

## 1. Objetivo

Permitir que los usuarios con rol de `ADMIN` puedan crear nuevas organizaciones (ONGs) en el sistema, asegurando que el endpoint esté protegido contra accesos no autorizados.

## 2. Requerimientos Funcionales

- Un usuario `ADMIN` debe poder enviar una solicitud `POST` con los datos de la organización.
- Los campos requeridos son `name`, `type`, y opcionalmente `description`.
- El sistema debe persistir la nueva organización en la base de datos.

## 3. Requerimientos de Seguridad

- **Autenticación**: El endpoint debe requerir un token JWT válido (`JwtAuthGuard`).
- **Autorización**: El endpoint debe estar restringido únicamente a usuarios con el rol `ADMIN` (`RolesGuard`).

## 4. Contrato de la API

### `POST /organization`

**Payload (JSON):**

```json
{
  "name": "Nombre de la ONG",
  "type": "ONG",
  "description": "Descripción opcional"
}
```

**Respuestas:**

- `201 Created`: Retorna el objeto `Organization` creado.
- `401 Unauthorized`: Token ausente o inválido.
- `403 Forbidden`: El usuario no tiene el rol `ADMIN`.
- `400 Bad Request`: Error de validación en el DTO.

## 5. Detalles Técnicos

### Componentes a modificar/crear

- `back/src/domain/organization/organization.controller.ts`: Agregar `@UseGuards(JwtAuthGuard, RolesGuard)` y `@Roles(UserRoleEnum.ADMIN)`.
- `back/src/domain/organization/dto/create-organization.dto.ts`: (Revisar si necesita cambios, parece correcto).

### Dependencias

- `JwtAuthGuard` (de `auth/guards/jwt-auth.guard.ts`)
- `RolesGuard` (de `auth/guards/roles.guard.ts`)
- `Roles` decorator (de `auth/decorators/roles.decorator.ts`)
- `UserRoleEnum` o constante para el rol `ADMIN`.

## 6. Plan de Pruebas

### Pruebas Unitarias (Service)

- Verificar que `organizationService.create` llama correctamente al repositorio.

### Pruebas de Integración/Controlador

- **Caso 1: Admin exitoso**. Mockear usuario con rol `ADMIN`, llamar al endpoint, esperar `201`.
- **Caso 2: Usuario no autorizado**. Mockear usuario con rol `PARTICIPANT`, llamar al endpoint, esperar `403`.
- **Caso 3: Usuario no autenticado**. Llamar al endpoint sin token, esperar `401`.
- **Caso 4: Payload inválido**. Enviar datos incorrectos, esperar `400`.

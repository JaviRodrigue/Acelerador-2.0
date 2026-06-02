## Spec: Auth test plan

### Decision

Opcion aprobada: avanzar a Spec.

El alcance inicial queda enfocado en tests unitarios y de validacion para el modulo
`auth`, especialmente:

- `AuthService`
- `AuthController`
- `RegisterDto`
- `LoginDto`

Quedan fuera del primer bloque los tests e2e y la cobertura completa de
`JwtStrategy`; se pueden agregar como segunda fase cuando los tests base esten
estables.

### Objetivo

Cubrir el comportamiento critico de autenticacion sin depender de base de datos,
red ni servidor HTTP real.

Los tests deben comprobar:

- registro de usuarios;
- asignacion de rol por defecto o explicito;
- generacion de JWT;
- login con credenciales validas e invalidas;
- serializacion segura del usuario, sin exponer `password`;
- delegacion correcta desde el controller;
- validaciones de los DTOs con reglas de `class-validator`.

### Archivos propuestos

- `src/domain/auth/auth.service.spec.ts`
- `src/domain/auth/auth.controller.spec.ts`
- `src/domain/auth/dto/register.dto.spec.ts`
- `src/domain/auth/dto/login.dto.spec.ts`

Tambien se puede combinar la validacion de DTOs en un solo archivo
`src/domain/auth/dto/auth.dto.spec.ts` si se prefiere menos fragmentacion.

### Estrategia de mocks

#### AuthService

Crear el testing module con providers mockeados:

- `JwtService`
- `UserService`
- repository de `Role` con `getRepositoryToken(Role)`
- repository de `UserRole` con `getRepositoryToken(UserRoleEntity)`

Mocks necesarios:

- `jwtService.sign`
- `userService.findByEmail`
- `userService.create`
- `userService.findOne`
- `roleRepository.findOne`
- `roleRepository.create`
- `roleRepository.save`
- `userRoleRepository.create`
- `userRoleRepository.save`
- `bcrypt.compare`

Los repositorios no deben tocar TypeORM real. Basta con objetos parciales con
funciones `jest.fn()`.

#### AuthController

Instanciar el controller con un `AuthService` mockeado.

Mocks necesarios:

- `authService.register`
- `authService.login`
- `authService.me`

No hace falta ejecutar guards en estos tests unitarios. Solo validar que el
controller delega al service con los argumentos correctos.

#### DTOs

Usar `plainToInstance` de `class-transformer` y `validate` de
`class-validator`.

Para probar `whitelist` y `forbidNonWhitelisted`, usar `ValidationPipe` de Nest
con la misma configuracion de `main.ts`:

- `transform: true`
- `whitelist: true`
- `forbidNonWhitelisted: true`

### Casos de prueba: AuthService.register

1. Registra un usuario nuevo con rol por defecto.
   - `userService.findByEmail` devuelve `null`.
   - `userService.create` crea el usuario.
   - `registerDto.role` no viene definido.
   - Se usa `UserRoleEnum.PARTICIPANT`.
   - Se asigna rol mediante `userRoleRepository.save`.
   - Se recarga el usuario con `userService.findOne`.
   - Retorna `{ accessToken, user }`.
   - El payload firmado contiene `sub`, `email` y `roles`.

2. Registra un usuario nuevo con rol explicito.
   - `registerDto.role` viene definido, por ejemplo `MENTOR`.
   - Se busca/crea ese rol y no el rol por defecto.

3. Usa un rol existente si ya esta en base.
   - `roleRepository.findOne` devuelve un rol.
   - No se llama a `roleRepository.save`.
   - Se crea la relacion usuario-rol.

4. Crea el rol si no existe.
   - `roleRepository.findOne` devuelve `null`.
   - Se llama a `roleRepository.create`.
   - Se llama a `roleRepository.save`.
   - Se usa el rol guardado para crear la relacion.

5. Rechaza email ya registrado.
   - `userService.findByEmail` devuelve un usuario.
   - Lanza `ConflictException`.
   - No llama a `userService.create`.
   - No asigna roles.
   - No firma JWT.

### Casos de prueba: AuthService.login

1. Hace login con credenciales validas.
   - `userService.findByEmail` devuelve usuario activo con password.
   - `bcrypt.compare` devuelve `true`.
   - Retorna `{ accessToken, user }`.
   - Firma payload con `sub`, `email` y `roles`.
   - El usuario serializado no incluye `password`.

2. Rechaza email inexistente.
   - `userService.findByEmail` devuelve `null`.
   - Lanza `UnauthorizedException`.
   - No llama a `bcrypt.compare`.
   - No firma JWT.

3. Rechaza usuario inactivo.
   - Usuario existe pero `active` es `false`.
   - Lanza `UnauthorizedException`.
   - No llama a `bcrypt.compare`.
   - No firma JWT.

4. Rechaza password invalida.
   - Usuario existe y esta activo.
   - `bcrypt.compare` devuelve `false`.
   - Lanza `UnauthorizedException`.
   - No firma JWT.

### Casos de prueba: AuthService.me

1. Devuelve usuario serializado.
   - Llama a `userService.findOne(userId)`.
   - Retorna datos publicos del usuario.
   - Incluye roles derivados de `user.userRoles`.
   - No incluye `password`.

2. Devuelve roles vacios si el usuario no tiene relaciones.
   - `user.userRoles` es `undefined` o `[]`.
   - Retorna `roles: []`.

### Casos de prueba: AuthController

1. `POST /auth/register` delega en `authService.register`.
   - Pasa el body recibido sin transformaciones extra.
   - Retorna exactamente lo que devuelve el service.

2. `POST /auth/login` delega en `authService.login`.
   - Pasa el body recibido.
   - Retorna exactamente lo que devuelve el service.

3. `GET /auth/me` delega en `authService.me`.
   - Toma `request.user.id`.
   - Retorna exactamente lo que devuelve el service.

4. El endpoint `me` mantiene proteccion con `JwtAuthGuard`.
   - Verificar metadata del metodo o dejarlo como test de integracion futuro.
   - Recomendacion inicial: no bloquear la primera tanda por este caso.

### Casos de prueba: RegisterDto

1. Acepta un registro valido minimo.
   - `firstName`, `lastName`, `email`, `password`.
   - Sin `avatarUrl`.
   - Sin `role`.

2. Acepta un registro valido completo.
   - Incluye `avatarUrl`.
   - Incluye `role` valido.

3. Rechaza email invalido.
   - `email` no cumple `IsEmail`.

4. Rechaza password menor a 8 caracteres.
   - `password` no cumple `MinLength(8)`.

5. Rechaza campos string con tipos incorrectos.
   - `firstName`, `lastName`, `password` no string.

6. Rechaza `avatarUrl` si viene con tipo incorrecto.
   - `avatarUrl` debe ser string cuando se envia.

7. Rechaza `role` invalido.
   - `role` debe pertenecer a `UserRole`.

8. Rechaza propiedades extra con `ValidationPipe`.
   - Usar `forbidNonWhitelisted: true`.

### Casos de prueba: LoginDto

1. Acepta login valido.
   - `email` valido.
   - `password` string.

2. Rechaza email invalido.

3. Rechaza password no string.

4. Rechaza propiedades extra con `ValidationPipe`.

### Datos de prueba sugeridos

Usuario base:

```ts
const user = {
  id: 'user-1',
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  password: 'hashed-password',
  avatarUrl: undefined,
  active: true,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  userRoles: [
    {
      role: {
        id: 'role-1',
        name: UserRoleEnum.PARTICIPANT,
      },
    },
  ],
} as User;
```

JWT esperado:

```ts
const token = 'signed-token';
```

Respuesta esperada:

```ts
{
  accessToken: token,
  user: {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    avatarUrl: user.avatarUrl,
    active: user.active,
    roles: [UserRoleEnum.PARTICIPANT],
    createdAt: user.createdAt,
  },
}
```

### Orden recomendado de implementacion

1. Crear `auth.service.spec.ts`.
2. Cubrir `register`, porque es el flujo con mas dependencias.
3. Cubrir `login`.
4. Cubrir `me`.
5. Crear `auth.controller.spec.ts`.
6. Crear tests de DTOs.
7. Ejecutar `pnpm test auth`.
8. Ejecutar `pnpm test`.

### Criterios de aceptacion

- Los tests nuevos pasan de forma aislada.
- `pnpm test auth` pasa.
- `pnpm test` pasa o, si falla por deuda existente, se documenta el fallo.
- No hay acceso real a base de datos.
- No se filtra `password` en ninguna respuesta serializada.
- Los mocks verifican llamadas importantes, no solo valores retornados.
- Los tests no dependen del orden de ejecucion.

### Riesgos y notas

- `AuthService.register` llama a `userService.findByEmail` antes de
  `userService.create`, y `UserService.create` tambien valida duplicados. Los
  tests de auth deben cubrir solo la responsabilidad visible de `AuthService`.
- `bcrypt.compare` debe restaurarse despues de cada test si se usa
  `jest.spyOn`.
- El guard de `me` no se ejecuta en unit tests de controller. Para probar el
  flujo real con Authorization header hace falta un e2e test.
- Si aparece el error de decorators en DTOs dentro del editor, revisar que VS
  Code este usando `back/tsconfig.json`.

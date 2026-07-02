# Plan: Gestión profunda de ediciones

## Backend

### 1. TeamService — implementar stubs
- `findAll(editionId?: string)` — query con `loadRelationCountAndMap` para participantCount y mentorCount
- `findOne(id: string)` — con relaciones: project, participants.participant.user, mentors.mentor.user
- `update(id: string, dto)` — acepta UUID, actualiza name/status
- `remove(id: string)` — delete por UUID
- `removeParticipant(dto: { teamId, participantId })` — delete from team_participants
- `removeMentor(dto: { teamId, mentorId })` — delete from team_mentors

### 2. TeamController — actualizar endpoints
- `GET /team` → `@Query('editionId') editionId?: string`
- `GET /team/:id` → id como string
- `PATCH /team/:id` → con `JwtAuthGuard + RolesGuard + ADMIN`
- `DELETE /team/:id` → con guards
- `POST /team/remove-participant` → nuevo endpoint
- `POST /team/remove-mentor` → nuevo endpoint

### 3. CreateProjectDto — reemplazar con campos reales
```ts
class CreateProjectDto {
  @IsString() title: string;
  @IsOptional() @IsString() description?: string;
  @IsUUID() editionId: string;
}
```

### 4. ProjectService — implementar stubs
- `create(dto)` — crea proyecto
- `findAll(editionId?: string)` — lista con leftJoin team
- `findOne(id: string)` — con relación team
- `update(id: string, dto)` — update
- `remove(id: string)` — delete
- `assignToTeam(projectId, teamId)` — settea projectId en team, actualiza status a ASSIGNED

### 5. ProjectController
- Actualizar todos los endpoints a UUID string + guards ADMIN
- `POST /project/:id/assign` → body: `{ teamId }`

## Frontend

### 1. types/team.ts
```ts
export interface Team { id, name, status, editionId, projectId?, createdAt, project?, participantCount?, mentorCount? }
export interface TeamDetail { ... con participantes y mentores completos }
export interface CreateTeamDto { name, editionId }
export interface UpdateTeamDto { name?, status? }
export interface AssignParticipantDto { teamId, participantId }
export interface RemoveParticipantDto { teamId, participantId }
export interface AssignMentorDto { teamId, mentorId }
export interface RemoveMentorDto { teamId, mentorId }
export const TEAM_STATUS_LABELS = { ... }
```

### 2. types/project.ts
```ts
export interface Project { id, title, description, status, editionId, createdAt, team? }
export interface CreateProjectDto { title, description?, editionId }
export interface UpdateProjectDto { title?, description?, status? }
export const PROJECT_STATUS_LABELS = { ... }
```

### 3. api/teams.service.ts
- `getTeams(editionId?)` → GET /team?editionId=
- `getTeam(id)` → GET /team/:id
- `createTeam(dto)` → POST /team
- `updateTeam(id, dto)` → PATCH /team/:id
- `deleteTeam(id)` → DELETE /team/:id
- `assignParticipant(dto)` → POST /team/assign-participant
- `removeParticipant(dto)` → POST /team/remove-participant
- `assignMentor(dto)` → POST /team/assign-mentor
- `removeMentor(dto)` → POST /team/remove-mentor

### 4. api/projects.service.ts
- `getProjects(editionId?)` → GET /project?editionId=
- `getProject(id)` → GET /project/:id
- `createProject(dto)` → POST /project
- `updateProject(id, dto)` → PATCH /project/:id
- `deleteProject(id)` → DELETE /project/:id
- `assignProjectToTeam(projectId, teamId)` → POST /project/:id/assign

### 5. api/participants.service.ts
- `getParticipants()` → GET /edition-participant
- `createParticipant(dto)` → POST /edition-participant
- `updateParticipant(id, dto)` → PATCH /edition-participant/:id
- `deleteParticipant(id)` → DELETE /edition-participant/:id

### 6. api/mentors.service.ts (misma estructura que participants)

### 7. EditionManagePage.tsx
Ruta: `/ediciones/:id`
Layout: 6 tabs con gestión completa:

**Tab General**: formulario editable (nombre, fechas, descripción, estado)

**Tab Equipos**:
- Tabla: Nombre, Estado (chip), Participantes, Mentores, Proyecto, Acciones
- "Crear equipo": diálogo con nombre
- Acciones por fila: Editar (nombre/estado), Eliminar (confirm), "Miembros" (diálogo con dos sub-listados: participantes asignados + mentores asignados, con botones Agregar/Quitar)

**Tab Proyectos**:
- Tabla: Título, Descripción, Estado (chip), Equipo asignado, Acciones
- "Crear proyecto": diálogo con título, descripción
- Acciones: Editar, Eliminar, "Asignar a equipo" (selector de equipos)

**Tab Participantes**:
- Tabla: Nombre, Email, Organización, Estado, Acciones
- "Agregar participante": selector de usuario + organización
- Acciones: Cambiar estado, Eliminar

**Tab Mentores**: (misma estructura que Participantes)

**Tab Hitos**:
- Tabla: Nombre, Fecha, Tipo (chip), Estado (chip), Acciones
- "Crear hito": nombre, descripción, fecha, tipo
- Acciones: Editar, Eliminar

### 8. App.tsx
- Agregar import EditionManagePage
- Agregar `<Route path="/ediciones/:id" element={<EditionManagePage />} />`

### 9. EdicionesPage.tsx
- Cambiar menú "Ver": `navigate(\`/ediciones/${edition.id}\`)`
- Importar `useNavigate` de react-router-dom

# Audit Report

## ✅ RESUELTOS

### `src/api/dashboard.service.ts` — Errores silenciados (Score 9) ✅

- `getMentorAlerts`, `getUserParticipation` y `getTeamProgress` tragaban errores devolviendo arrays vacíos.
- **Fix:** Se eliminaron los bloques try/catch. Los errores ahora se propagan al componente que los maneja con `setError(getApiError(e))`.

### `src/api/users.service.ts` — Tipos duplicados (Score 7) ✅

- `getFilteredUsers` y `getAdminUsers` llamaban al mismo endpoint `/user/filter` con tipos diferentes.
- **Fix:** Se eliminó `getAdminUsers` (redundante). Se unificaron `PaginatedUsersResponseDto` y `PaginatedUserFilterResponse` usando `UserFilterResponse` como tipo base. Se agregó campo `team` a `UserFilterResponse` para compatibilidad con `ParticipantesPage`.

### `src/components/shared/StatusChip.tsx` — Lógica confusa (Score 5) ✅

- La lógica de `finalStatus` era implícita y confusa (`active` sobreescribía `status` sin documentación clara).
- **Fix:** Se extrajo la lógica a una función `resolveStatus()` con prioridad explícita: `active` > `status` > default `'Inactivo'`.

### `src/pages/DashboardPage.tsx` — Fetching duplicado (Score 6) ✅

- El primer `useEffect` establecía `selectedEditionId`, disparando inmediatamente el segundo `useEffect` y causandollamadas HTTP duplicadas.
- **Fix:** Se agregó `useRef` `initialLoadDone` para que el segundo `useEffect` solo se ejecute en cambios manuales del usuario, no en la carga inicial.

---

## PENDIENTES (Low Priority)

### `src/api/users.service.ts` (1)

- `createUser` es un wrapper redundante around `register` from `auth.service.ts`. The `register` function should be used directly. **(Score 3)**

### `src/pages/DashboardPage.tsx` (2)

- Helper functions (`getStepIndex`, `getProgress`, `upcomingMilestones`) can be extracted to a separate utility file. **(Score 2)**
- Sub-components (`EditionProgress`, `MilestonesSection`, `MilestoneBar`) can be extracted to their own files. **(Score 2)**

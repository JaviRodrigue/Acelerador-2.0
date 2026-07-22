# Auditoría General — Acelerador 2.0

## Objetivo

Cruzar el alcance funcional definido en `contexto.md` contra el estado real del código para identificar gaps, parcialidades y funcionalidades faltantes.

Fecha de auditoría: 2026-07-18

---

## Lo que ya existe (implementado)

El sistema tiene una base sólida con:

- **17 entidades** modeladas: User, Role, UserRole, Organization, OrganizationMember, Edition, EditionParticipant, EditionMentor, Milestone, Project, Team, TeamParticipant, TeamMentor, TeamMessage, Followup, Evaluation, Certificate
- **13 controllers** con CRUD completo, roles y documentación Swagger
- **6 roles**: ADMIN, PARTICIPANT, MENTOR, JUDGE, NGO_MANAGER, COMPANY_MANAGER
- **14 páginas en frontend** con consumo real de API: Dashboard, Ediciones, EditionManage, Equipos, TeamDetail, Participantes, ParticipantValidation, ONGs, Users, Seguimiento, Perfil, Login, Register, LandingPage
- **14 servicios de API** en frontend cubriendo todos los endpoints del backend
- **30+ componentes** reutilizables
- **5 migraciones** y **1 seed completo** (905 líneas, crea admin, ediciones, equipos, proyectos, mentores, etc.)
- **Autenticación JWT** con guards por rol

---

## Gaps — Lo que falta

### Gap 1: Entidad Empresa no existe (CRÍTICO)

**Referencia en contexto.md**: §10, §12

El contexto define que las **empresas** tienen referentes y mentores. Un mentor debe estar asociado a una empresa.

**Estado actual**: No existe la entidad `Company` en el backend. Los mentores se vinculan directamente al sistema sin empresa asociada.

**Impacto**: Los mentores están "flotando" sin organización. No se puede saber de qué empresa provienen. Violación directa del modelo de datos planteado.

---

### Gap 2: Sistema de Invitaciones no existe (CRÍTICO)

**Referencia en contexto.md**: §9, §10, §18

El contexto define claramente un flujo de **invitación** para ONGs, alumnos y mentores. Las ONGs reciben invitación y convocan a sus alumnos.

**Estado actual**: Los enums `InvitationType`/`InvitationStatus` están definidos pero **no hay entity, tabla, controller, ni UI**. Es código muerto.

**Impacto**: El flujo de convocatoria no puede funcionar. No hay forma de invitar usuarios a registrarse.

---

### Gap 3: ONGs sin CRUD completo en frontend (ALTO)

**Referencia en contexto.md**: §9, §5.1

El contexto dice que se debe registrar la ONG, validarla y cargar referentes responsables.

**Estado actual**: Backend tiene entity `Organization` + controller. Frontend tiene página `ONGs` pero **sin opciones de editar ni eliminar**.

**Impacto**: No se puede administrar el ciclo de vida completo de una ONG desde la plataforma.

---

### Gap 4: No hay validación de mentores (ALTO)

**Referencia en contexto.md**: §10

El contexto dice: "las empresas validan mentores internamente y luego son validados en la plataforma".

**Estado actual**: Solo existe `ParticipantValidation` en frontend. **No hay flujo de validación de mentores**.

**Impacto**: Los mentores se activan sin pasar por ningún proceso de validación.

---

### Gap 5: Jurado/Veedor sin UI (ALTO)

**Referencia en contexto.md**: §14, §27

El contexto define que el jurado puede "visualizar proyectos y cargar observaciones finales".

**Estado actual**: El rol `JUDGE` existe pero **no hay página de evaluación** para que el jurado califique proyectos.

**Impacto**: El cierre de edición no puede realizarse correctamente. No hay forma de que el jurado ejerza su rol.

---

### Gap 6: Certificados/Diplomas sin gestión (ALTO)

**Referencia en contexto.md**: §15, §28

El contexto dice que al finalizar se generan diplomas para participantes, mentores y jurados.

**Estado actual**: La entity `Certificate` existe pero **no hay UI para administrarlos ni emitirlos**.

**Impacto**: No se puede entregar el deliverable final del programa. Los participantes no reciben su diploma.

---

### Gap 7: No hay servicio de email (MEDIO)

**Referencia en contexto.md**: §30

El contexto dice: "solo emails básicos/manuales" para el MVP.

**Estado actual**: **No hay ningún servicio de email** implementado. Ni para invitaciones, ni para notificaciones, ni para nada.

**Impacto**: No hay forma de notificar a usuarios sobre eventos relevantes (asignación a equipo, hitos próximos, etc.).

---

### Gap 8: Acceso posterior de empresas a participantes no existe (MEDIO)

**Referencia en contexto.md**: §16, §29

El contexto dice que después de finalizada la edición, las empresas pueden ver participantes, proyectos, equipos y nivel de participación.

**Estado actual**: **No existe esta funcionalidad**.

**Impacto**: Las empresas no pueden hacer seguimiento de sus mentores ni de los proyectos que apoyaron.

---

### Gap 9: Auth incompleta en controllers (MEDIO)

**Referencia en contexto.md**: §32

**Estado actual**: Los controllers de Evaluation, Certificate, TeamParticipant y TeamMentor **no tienen guards de autenticación**.

**Impacto**: Cualquier usuario puede acceder a estos endpoints sin autenticación. Riesgo de seguridad.

---

### Gap 10: Frontend no maneja refresh tokens (BAJO)

**Referencia en contexto.md**: No explícito, pero es buena práctica.

**Estado actual**: El backend soporta refresh tokens pero el frontend solo guarda `accessToken` y no refresca automáticamente.

**Impacto**: Los usuarios experimentan sesiones que expiran sin aviso y deben re-loguearse.

---

### Gap 11: Cobertura de tests muy baja (BAJO)

**Referencia en contexto.md**: §32

**Estado actual**: Solo existen tests de auth y organization. Faltan tests para: User, Edition, Team, Project, Followup, Evaluation, Certificate, Milestone, Statistics.

**Impacto**: Riesgo de regresiones. Dificultad para refactorear con confianza.

---

## Resumen visual

| Capa | Estado | Gap |
|------|--------|-----|
| Usuarios y roles | ✅ Completo | — |
| Ediciones | ✅ Completo | — |
| Proyectos | ✅ Completo | — |
| Equipos | ✅ Completo | — |
| Hitos/entregas | ✅ Completo | — |
| Seguimiento básico | ✅ Completo | — |
| ONGs (CRUD completo) | ⚠️ Parcial | Falta editar/eliminar en UI |
| **Empresas** | ❌ No existe | Falta la entidad completa |
| **Invitaciones** | ❌ No existe | Falta entity, controller, UI |
| **Validación de mentores** | ❌ No existe | Falta flujo completo |
| **Jurado/Evaluación UI** | ❌ No existe | Falta página para jurados |
| **Certificados/Diplomas UI** | ❌ No existe | Falta gestión y emisión |
| **Email/Notificaciones** | ❌ No existe | Sin servicio de email |
| **Acceso post-edición empresas** | ❌ No existe | Sin funcionalidad |
| Tests | ⚠️ ~15% cubierto | Solo auth y org |
| Seguridad (guards) | ⚠️ Parcial | Faltan en 4 controllers |

---

## Recomendación de priorización

### Fase 1 — Fundamentos (obligatorio para MVP funcional)

1. **Entidad Empresa** — Sin esto, los mentores están flotando sin organización. Es la base para el resto.
2. **Sistema de Invitaciones** — El flujo de convocatoria no puede funcionar sin esto. Habilita alta de ONGs, alumnos y mentores.

### Fase 2 — Funcionalidad core del programa

3. **UI de Jurado/Evaluación** — El cierre de edición depende de esto. Sin jurado evaluando, la edición no puede finalizar.
4. **Certificados/Diplomas UI** — Es el deliverable final del programa. Los participantes esperan su diploma.
5. **Validación de mentores** — Completar el flujo de alta de mentores.

### Fase 3 — Completar y endurecer

6. **CRUD completo de ONGs en frontend** — Editar y eliminar desde la UI.
7. **Servicio de email básico** — Notificaciones mínimas para que el sistema sea usable en producción.
8. **Acceso post-edición para empresas** — Funcionalidad deseada para el cierre.
9. **Auth guards en controllers faltantes** — Seguridad.
10. **Refresh tokens en frontend** — Experiencia de usuario.
11. **Tests** — Estabilidad a largo plazo.

---

## Criterios orientativos del contexto.md (§33)

El documento dice que una primera versión funcional debería permitir al menos:

| Criterio | Estado |
|----------|--------|
| Administrar usuarios | ✅ |
| Diferenciar tipos de usuario | ✅ |
| Administrar ediciones | ✅ |
| Administrar proyectos por edición | ✅ |
| Administrar equipos | ✅ |
| Asociar participantes y mentores a equipos | ✅ |
| Asignar proyectos a equipos | ✅ |
| Definir hitos y entregas por edición | ✅ |
| Brindar consultas básicas de seguimiento según el rol | ⚠️ Parcial — falta jurado |

**Conclusión**: El sistema cubre ~85% de los criterios orientativos. El gap principal es el rol de Jurado y la entidad Empresa.

# Guion de Demo — Plataforma Acelerador

> Demo completa (~40 min) · Historia lineal por rol · Orden recomendado de presentación

---

## Preparación (antes de empezar)

### Levantar el entorno

```bash
# Backend (API)
cd back
npm run dev

# Frontend (Vite + React)
cd front
npm run dev
```

- URL del front: `http://localhost:5173`
- URL del back: la configurada por el backend (`.env`)

### Credenciales de ejemplo (contraseña temporal de creación: `12345678`)

| Rol | Qué muestra en la demo |
| --- | --- |
| `ADMIN` | El panóptico completo: dashboard, ediciones, usuarios, organizaciones, alertas |
| `NGO_MANAGER` | Validación de participantes y directorio de su ONG |
| `COMPANY_MANAGER` | Monitoreo de mentores de su empresa |
| `MENTOR` | Evaluación de hitos, proyecto, altas/bajas en su equipo |
| `PARTICIPANT` | Dashboard, entrega de hitos, observaciones y cierre del ciclo |
| `JUDGE` | Evaluación de proyectos en fase de cierre |

### Notas importantes — qué NO tocar en la demo

- **No borrar** datos reales (organizaciones, usuarios, ediciones).
- **No avanzar la fase de la edición** salvo en el bloque de cierre (Acto 7); si la edición está en `EXECUTION`, avanzar a `CLOSING` cambia qué pestañas y botones se ven.
- El flujo estrella (entrega → observación → alerta → re-entrega) necesita al menos un **milestone entregable sin entregar** para el participante y que exista **un equipo con mentor asignado**.
- Sugerencia: sembrar los datos ANTES de la demo para que el ciclo de entregas quede "listo para disparar" en vivo.

---

## Acto 1 — Bienvenida y acceso (≈4 min)

### 1.1 Landing (`/`)
**Acción:** entrar a la raíz.
**Resultado esperado:**
- Sección de bienvenida con el nombre del programa.
- Estadísticas (participantes, ONGs, ediciones).
- Features de la plataforma.
- Flujo del programa (etapas).
- Sección de roles (para qué sirve cada uno).
- Sección de acceso (login/registro).

**Discurso sugerido:** "El punto de entrada público de la plataforma: acá se explica qué es el programa, cómo se compone y quiénes participan."

### 1.2 Registro público (`/register`)
**Acción:** navegar a Registro y mostrar el formulario.
**Resultado esperado:**
- Formulario: nombre, apellido, email, contraseña, confirmación y selector de **ONG**.
- Si la convocatoria está cerrada, muestra el aviso de "Convocatoria cerrada".
- Si se completa, muestra la pantalla **"Esperando aprobación de la ONG"** (el participante recién registrado queda pendiente de validación).

> No completar el registro en vivo (crearía un usuario real). Mostrar la pantalla y cancelar.

### 1.3 Login (`/login`)
**Acción:** ingresar como **ADMIN**.
**Resultado esperado:** redirige a `/dashboard` con el panel de administrador.

---

## Acto 2 — ADMIN: el panóptico (≈10 min)

### 2.1 Dashboard Admin (`/dashboard`)
**Acción:** recorrer el panel.
**Resultado esperado:**
- **KPIs:** ONGs activas, ediciones, participantes, mentores, proyectos y equipos (de la edición seleccionada).
- **Selector de edición** (cambia los datos mostrados).
- **Progreso de la edición** (fases).
- **Próximos hitos** (fechas y tipos).
- **Progreso de hitos por equipo** (avance agregado).
- **Tabla de progreso de equipos** (estado por equipo).

**Discurso sugerido:** "El admin ve el estado completo del programa: métricas globales, avance de la edición y progreso de cada equipo."

### 2.2 Alertas de mentores ⭐ (funcionalidad destacada)
**Acción:** entrar a la sección de **Alertas de mentores** en el dashboard.
**Resultado esperado:**
- Filtros: **Todas / Pendientes / En revisión / Resueltas**.
- Fila de alerta con: equipo, autor, contenido, categoría, estado.
- Botón **"Ver"** → navega a `/seguimiento?highlight=<id>` con la alerta resaltada.
- Botón **"En revisión"** (PENDING → IN_REVIEW).
- Botón **"Resolver"** → diálogo con comentario opcional de resolución.
- Botón **"Reabrir"** (vuelve a PENDING).
- Las resueltas muestran debajo: equipo, quién resolvió y comentario.

**Acción sugerida en vivo:** tomar una alerta **Pendiente**, marcarla **En revisión** y luego **Resolver** con comentario. Reabrirla y dejarla como estaba si hace falta para el Acto 6.

### 2.3 Ediciones (`/ediciones`)
**Acción:** recorrer la página.
**Resultado esperado:**
- **Edición actual** destacada con borde y chip de estado (clic → gestión).
- **Historial** de ediciones con filtros por **estado** y **año**.
- Botón **"Nueva edición"** (modal con nombre, descripción, fechas).
- Menú de cada edición: **Ver** (→ gestión) y **Eliminar** (con confirmación).
- Paginación.

> No eliminar ni crear ediciones en vivo salvo que quieras demostrar el alta.

### 2.4 Gestión de edición (`/ediciones/:id`) ⭐
**Acción:** entrar a la edición actual.
**Resultado esperado:**
- **Stepper de fases** con botón de transición (Planificación → Convocatoria → Armado de Equipos → Ejecución → Evaluación/Cierre → Finalizada).
- **Diálogo de transición de fase** con confirmación.
- **Pestañas por fase:**
  - **General:** datos de la edición.
  - **Proyectos:** listado, creación, asignación a equipo (en armado de equipos).
  - **Hitos:** definición de hitos/entregables con fechas (en planificación).
  - **Participantes:** alta y validación.
  - **Mentores:** alta y validación.
  - **Equipos:** creación, asignación de participantes y mentores.
  - **Evaluación:** disponible en cierre/finalizada.

> El stepper es el corazón del ciclo de vida: conviene mostrarlo una sola vez explicando qué habilita cada fase.

### 2.5 Usuarios (`/usuarios`)
**Acción:** recorrer la página.
**Resultado esperado:**
- Tabla con nombre, email, rol (chips de colores), estado y acciones.
- Búsqueda por nombre/email, filtros por **rol** y **edición**.
- **Crear usuario** (modal): nombre, apellido, email, contraseña fija `12345678`, rol y organización según rol.
  - Disponible solo en fase **Convocatoria**.
  - "Agregar participantes de ediciones anteriores".
- Acciones por fila: **Ver detalle**, **Editar**, **Desactivar**.
- En fase de cierre: botón **"Emitir certificados"** (participación).

> No crear usuarios en vivo salvo que quieras demostrarlo; el modal es largo.

### 2.6 Organizaciones (`/organizaciones`)
**Acción:** recorrer la página.
**Resultado esperado:**
- Tabs: **Todas / ONGs / Empresas / Inst. Educativas**.
- Tabla con nombre, tipo, contacto, descripción, estado (activa/inactiva).
- **Registrar organización** (modal) con **referentes** (nombre, apellido, email, cargo).
- **Detalle** de una organización: datos + **miembros** con roles (Representante/Coordinador/Colaborador), agregar miembro, remover miembro.
- Editar y eliminar con confirmación.
- El alta se bloquea durante la ejecución de la edición.

---

## Acto 3 — NGO_MANAGER: cuidar a los participantes (≈6 min)

**Acción:** cerrar sesión como Admin y entrar como **NGO_MANAGER**.

### 3.1 Dashboard ONG (`/dashboard`)
**Resultado esperado:**
- KPIs: participantes totales, aprobados, pendientes, rechazados/inactivos.
- Panel de **Filtros y Búsqueda**: nombre/email, edición, estado de validación, estado general.
- Tabla **"Mis Participantes"** con: nombre, email, edición, estado de validación, equipo, proyecto, estado general, asistencia, participación.
- Acciones: **editar observación** (nota) y **ver detalle**.

**Discurso sugerido:** "La ONG sigue a sus propios participantes: quién está aprobado, en qué equipo y con qué métricas."

### 3.2 Validar participantes (`/validar-participantes`) ⭐
**Acción:** entrar a la página.
**Resultado esperado:**
- Solo muestra participantes en `REGISTERED` o `PENDING_VALIDATION`.
- Botones **Aprobar** / **Rechazar** por fila.
- Snackbar de confirmación ("Participante aprobado/rechazado").

**Acción sugerida en vivo:** aprobar un participante pendiente (si hay alguno sembrado) para mostrar el cambio de estado.

### 3.3 Mis participantes (directorio completo)
**Acción:** entrar a **Mis Participantes**.
**Resultado esperado:**
- KPIs: total aprobados, con equipo, sin equipo, activos.
- Filtros + tabla con columnas ampliadas (observaciones).
- **Detalle del participante:** datos, equipo, proyecto, **cambio de estado** (aprobado/asignado/activo/inactivo/finalizado/rechazado), observaciones editables e **historial de seguimiento del mentor**.

---

## Acto 4 — COMPANY_MANAGER: impacto de la empresa (≈4 min)

**Acción:** cerrar sesión y entrar como **COMPANY_MANAGER**.

### 4.1 Dashboard de monitoreo (`/dashboard`)
**Resultado esperado:**
- Título con el nombre de la empresa.
- Filtros: búsqueda (mentor/email/equipo), edición, estado de validación/pipeline.
- **Métricas dinámicas:** total mentores, pendientes de aprobación, aprobados/activos, asignados a equipos.
- Tabla de solo lectura con: mentor, email, edición, estado de validación, equipo, proyecto, alumnos del equipo.
- Si la edición está finalizada: **Vista B (historial de impacto post-cierre)**.

### 4.2 Ficha del mentor (solo lectura)
**Acción:** abrir el ojo de una fila.
**Resultado esperado:**
- Modal con: empresa, estado de validación, equipo asignado, proyecto acompañado.
- **Actividad y registros de seguimiento** (historial cronológico del mentor).

### 4.3 Mentores (`/mentores`)
**Acción:** entrar a la página.
**Resultado esperado:**
- Vista filtrada a "Mentores de mi organización".
- Botón **"Inscribir mentor"** (modal): nombre, apellido, email, empresa (fija para el manager), edición y aviso de contraseña temporal `12345678`.
- Tabla con estados del pipeline y acción de dar de baja/cancelar postulación.

> No inscribir en vivo salvo que quieras demostrar el alta.

---

## Acto 5 — MENTOR: acompañar al equipo (≈7 min)

**Acción:** cerrar sesión y entrar como **MENTOR**.

### 5.1 Dashboard Mentor (`/dashboard`)
**Resultado esperado:**
- Encabezado "Hitos y Entregables del Programa".
- Tabs por equipo (si tiene más de uno).
- **Vista de equipo** (MentorTeamView): progreso y próximos hitos.

### 5.2 Evaluar un hito ⭐
**Acción:** seleccionar el equipo y evaluar un milestone entregado.
**Resultado esperado:**
- Aprobar/rechazar con **comentario**.
- El estado del milestone cambia (Aprobado / Observado).
- Si **rechaza/observa**, se dispara la alerta que verá el Admin (Acto 2) y el participante (Acto 6).

### 5.3 Gestión de proyecto
**Acción:** avanzar el estado del proyecto.
**Resultado esperado:**
- Cambio de estado (por ejemplo, En desarrollo → Presentado), visible en el detalle del proyecto.

### 5.4 Detalle de equipo (`/equipos/:id`)
**Acción:** entrar al equipo.
**Resultado esperado:**
- Proyecto asignado (con botón **Ver proyecto**).
- **Mentores** asignados.
- **Participantes** con su estado.
- Acciones del mentor: **Dar de baja** (ACTIVE/ASSIGNED → INACTIVE) y **Reactivar** (INACTIVE → ACTIVE).
- **Foro del equipo** (TeamForum).

**Discurso sugerido:** "El mentor opera en el terreno: evalúa entregas, da de baja participantes que abandonan y registra avances en el foro."

---

## Acto 6 — PARTICIPANT: cerrar el ciclo ⭐ (≈6 min)

**Acción:** cerrar sesión y entrar como **PARTICIPANT**.

> Este es el flujo estrella: enlaza participante, mentor y admin en una sola historia.

### 6.1 Dashboard Participante (`/dashboard`)
**Resultado esperado:**
- **Estado de participación** (chip).
- **Mi Equipo:** participantes y mentores asignados.
- **Proyecto Asignado** (título y estado).
- **Próximos hitos** con botones de entrega.
- **Progreso de hitos** (barra).

### 6.2 Entregar un hito → Observado
**Acción:** entregar un milestone entregable.
**Resultado esperado:**
- El milestone pasa a **Entregado** y luego, si el mentor lo observa, a **Observado**.
- Se **genera la alerta** visible para Admin y Mentor.

> Para que el flujo cierre en vivo: que el mentor (Acto 5) ya haya observado la entrega, o que lo hagas antes de esta pantalla.

### 6.3 Ver la observación (icono ojo) ⭐
**Acción:** pulsar el icono ojo "Ver observación" en el milestone observado.
**Resultado esperado:**
- Navega a `/seguimiento?highlight=<id>`.
- Abre la pestaña **"Observaciones del Equipo"**.
- El timeline muestra la alerta **resaltada** con el comentario del mentor.

### 6.4 Re-entregar → Aprobado (alerta auto-resuelta) ⭐
**Acción:** re-entregar el hito (corregido).
**Resultado esperado:**
- El milestone pasa a **Aprobado**.
- La alerta se resuelve automáticamente: aparece **"Resuelta automáticamente al aprobar la re-entrega"**.

### 6.5 Cierre del ciclo como Admin
**Acción:** volver a entrar como Admin → Dashboard → **Alertas de mentores**.
**Resultado esperado:**
- La alerta del ciclo aparece **Resuelta**, con quién la resolvió y el comentario automático.

**Discurso sugerido:** "El participante entrega, el mentor observa, el equipo corrige, y la plataforma cierra el círculo: la alerta se resuelve sola cuando la entrega queda aprobada."

---

## Acto 7 — JUDGE y cierre (≈3 min)

**Acción:** cerrar sesión y entrar como **JUDGE**.

### 7.1 Dashboard Jurado (`/dashboard`)
**Resultado esperado:**
- Aviso si la edición está en **Evaluación / Cierre**.
- KPIs: proyectos disponibles para evaluar y evaluaciones realizadas.
- Tabla de **Proyectos para Evaluación** (solo `PRESENTED`):
  - Botón **Ver información del equipo** (modal con participantes, mentores y entregables).
  - Botón **Evaluar** (habilitado solo en fase de cierre).
- Modal de evaluación: título/descripción, **hitos entregados** (con links y comentarios), **resultado** (Pendiente/Aprobado/Rechazado/Sobresaliente) y **observaciones cualitativas**.
- **Certificaciones y Diplomas**.

### 7.2 Evaluaciones (`/evaluaciones`)
**Resultado esperado:**
- Tabla consolidada: proyecto, edición, resultado (chip de color), observaciones (con "Ver más" si son largas), evaluador, fecha.
- Aviso si no se está en fase de evaluación/cierre.

### 7.3 Cierre final
**Acción (opcional, admin):** avanzar la edición a **Cierre/Finalizada** y emitir **certificados** desde Usuarios.
**Discurso sugerido:** "Con las evaluaciones cargadas, la edición se cierra y se emiten certificados de participación a quienes completaron el programa."

---

## Resumen de la historia (para recordar durante la demo)

1. **Admin** arma y supervisa el programa (ediciones, fases, equipos, alertas).
2. **ONG** valida y acompaña a los participantes.
3. **Empresa** monitorea el impacto de sus mentores.
4. **Mentor** evalúa entregas y gestiona su equipo.
5. **Participante** entrega, corrige y cierra el ciclo con la alerta auto-resuelta.
6. **Jurado** evalúa los proyectos en el cierre.

El **hilo conductor** es el ciclo de seguimiento: **entrega → observación → alerta → corrección → aprobación → resolución automática**.

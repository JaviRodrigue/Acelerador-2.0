# Contexto general del proyecto Acelerador 2.0

## 1. Introducción

Este documento tiene como objetivo definir un alcance funcional preliminar para la plataforma del Acelerador v2.0, a partir de una primera definición de entidades, roles y funciones administrativas del programa.

Se trata de un documento base de trabajo, centrado exclusivamente en la funcionalidad esperada del producto, sin avanzar todavía en el análisis detallado, la planificación técnica ni la definición de arquitectura.

La intención es ofrecer un marco inicial claro para que el equipo pueda luego profundizar el análisis, completar reglas de negocio, identificar flujos y transformar este alcance en backlog y plan de trabajo.

## 2. Objetivo general

Diseñar y construir una plataforma web que permita administrar y acompañar la operación del Acelerador, contemplando la gestión de usuarios, roles, ediciones, proyectos, equipos, hitos y seguimiento general de la actividad de los participantes.

## 3. Alcance funcional general

La plataforma deberá permitir:

- administrar usuarios
- administrar las ediciones del programa
- administrar los proyectos disponibles en cada edición
- administrar la conformación de equipos
- asociar participantes, mentores y proyectos a cada equipo
- definir hitos, entregas y fechas relevantes de cada edición
- dar visibilidad y seguimiento a la actividad de los equipos y participantes según el rol de cada usuario

Este alcance está pensado como una base funcional inicial, sobre la cual luego podrá profundizarse el análisis de comportamiento, validaciones, navegación, permisos detallados y evolución del producto.

## 4. Usuarios y tipos de usuario

La plataforma deberá contemplar la existencia de usuarios con distintos tipos de perfil y distintos niveles de acceso a la información y a las funciones del sistema.

### 4.1. Admins

Corresponden a los organizadores del programa.

Capacidades funcionales esperadas:

- administrar usuarios
- administrar ediciones
- administrar proyectos
- administrar equipos
- asignar participantes, mentores y proyectos
- definir hitos, entregas y fechas relevantes de una edición
- consultar visión global del estado general del programa
- monitorear información transversal de todas las ediciones, equipos y participantes

### 4.2. Referentes de ONGs

Son usuarios pertenecientes a alguna de las organizaciones participantes. No forman parte de los equipos de trabajo.

Capacidades funcionales esperadas:

- visualizar los participantes pertenecientes a su ONG
- consultar en qué equipo se encuentra cada participante
- consultar cuál es el proyecto asociado a ese equipo
- consultar información vinculada al seguimiento de sus participantes, por ejemplo:
  - asistencia
  - participación general
  - equipo asignado
  - proyecto asignado
  - estado general del proceso

En principio, su acceso estará limitado a la información vinculada a los participantes de su propia organización.

### 4.3. Mentores

Son los referentes de cada equipo y pertenecen a una empresa.

Capacidades funcionales esperadas:

- visualizar la información del equipo o equipos que acompañan
- consultar los participantes del equipo
- consultar el proyecto asignado
- realizar seguimiento de la actividad general del equipo
- reportar avances
- reportar alertas, observaciones o situaciones a tener en cuenta

En principio, su acceso estará centrado en el o los equipos a su cargo.

### 4.4. Participantes

Son los integrantes de los equipos de trabajo.

Capacidades funcionales esperadas:

- consultar su equipo
- consultar el proyecto asignado
- visualizar hitos, entregas y fechas relevantes
- consultar información general vinculada a su participación en el programa

La definición más detallada de su interacción con la plataforma deberá profundizarse durante el análisis posterior.

## 5. Entidades administrables

A continuación se describe la estructura funcional preliminar de las principales entidades que la plataforma deberá permitir administrar.

### 5.1. Usuarios

La plataforma deberá permitir administrar usuarios.

Información funcional preliminar:

- datos básicos del usuario
- tipo de usuario
- organización o empresa a la que pertenece, cuando corresponda
- vinculación con ONG, empresa, equipo o edición, según el caso
- estado del usuario

Operaciones esperadas:

- alta
- edición
- baja lógica o desactivación
- consulta

### 5.2. Tipos de usuario

La plataforma deberá contemplar tipos de usuario como criterio funcional de segmentación y permisos.

Tipos inicialmente previstos:

- Admin
- Referente ONG
- Mentor
- Participante

La definición detallada de permisos por rol podrá ser profundizada en una etapa posterior.

### 5.3. Ediciones

La plataforma deberá permitir administrar las distintas ediciones del Acelerador.

Cada edición podrá incluir:

- nombre o identificación de la edición
- fecha de inicio
- fecha de fin
- descripción general
- hitos relevantes
- entregas esperadas
- fechas asociadas a hitos y entregas
- proyectos posibles para esa edición
- equipos participantes de esa edición

Operaciones esperadas:

- alta
- edición
- consulta
- definición y actualización de hitos y entregables

La edición funciona como uno de los ejes principales de organización funcional del sistema.

### 5.4. Proyectos

La plataforma deberá permitir administrar los proyectos posibles dentro de cada edición.

Cada edición podrá contar con uno o más proyectos posibles, que representan aquello que los equipos podrían llegar a implementar.

Información funcional preliminar:

- nombre del proyecto
- descripción
- edición a la que pertenece
- estado
- observaciones o variantes, si correspondiera

Operaciones esperadas:

- alta
- edición
- consulta
- asociación a una edición

Más adelante podrá profundizarse la necesidad de contemplar variantes o adaptaciones de un mismo proyecto por equipo.

### 5.5. Equipos

La plataforma deberá permitir administrar los equipos de trabajo de cada edición.

Cada equipo pertenecerá a una edición y estará compuesto por:

- un conjunto de participantes
- uno o más mentores
- eventualmente, un proyecto asignado

Información funcional preliminar:

- nombre o identificador del equipo
- edición a la que pertenece
- participantes asociados
- mentor o mentores asociados
- proyecto asignado
- estado general del equipo

Operaciones esperadas:

- alta
- edición
- consulta
- asignación de participantes
- asignación de mentores
- asignación de proyecto

Se contempla que los equipos puedan inicialmente existir dentro de una edición y que la asignación concreta de proyecto ocurra en un momento posterior.

### 5.6. Hitos y entregas

La plataforma deberá permitir registrar y administrar hitos, entregas y fechas relevantes asociadas a cada edición.

Información funcional preliminar:

- nombre del hito o entrega
- descripción
- fecha prevista
- edición asociada
- tipo de instancia
- estado o cumplimiento

Estas definiciones servirán luego como base para verificar si los equipos cumplen con las instancias previstas por el programa.

## 6. Seguimiento y monitoreo

Además de la administración de entidades, la plataforma deberá ofrecer capacidades de seguimiento y consulta según el rol del usuario.

### 6.1. Seguimiento por parte de Admins

Los Admins deberán contar con una visión global del programa, incluyendo:

- participantes
- equipos
- proyectos
- hitos y entregas
- estado general de avance
- alertas o desvíos reportados

### 6.2. Seguimiento por parte de Referentes ONG

Los Referentes ONG deberán poder monitorear la situación de los participantes de su organización, por ejemplo:

- asistencia
- equipo asignado
- proyecto vinculado
- estado general de participación

### 6.3. Seguimiento por parte de Mentores

Los Mentores deberán poder seguir la actividad del equipo que acompañan y registrar:

- avances
- alertas
- observaciones

### 6.4. Consulta por parte de Participantes

Los Participantes deberán poder visualizar información relevante para su recorrido dentro del programa, principalmente vinculada a:

- su equipo
- su proyecto
- hitos y entregas
- información general de la edición

## 7. Estructura funcional preliminar

A nivel conceptual, la funcionalidad descrita hasta aquí se apoya en una estructura de datos no transaccional, centrada en entidades de administración y seguimiento.

De manera preliminar, las principales relaciones funcionales son:

- una edición tiene proyectos posibles
- una edición tiene equipos
- una edición tiene hitos y entregas
- un equipo pertenece a una edición
- un equipo tiene participantes
- un equipo tiene uno o más mentores
- un equipo puede tener un proyecto asignado
- un participante debe estar asociado a una ONG
- un mentor puede debe asociado a una empresa
- un referente ONG monitorea participantes de su organización

La definición detallada del modelo de datos, cardinalidades, reglas y restricciones será parte del análisis posterior.

## 8. Flujo operativo del Acelerador

El Acelerador funciona por ediciones. Cada edición atraviesa distintas etapas operativas:

- Planificación
- Convocatoria
- Armado de equipos
- Ejecución / Acelerador activo
- Evaluación y cierre
- Finalización

## 9. ONG y participantes

### Alta de ONG

El proceso comienza cuando una ONG se acerca al programa y demuestra interés sobre la iniciativa. Un Admin del sistema valida si la ONG puede participar del Acelerador. Una vez aprobada:

- se registra la ONG
- y se cargan uno o más referentes responsables

Nueva entidad detectada:

- ONG
- Referente ONG

### Convocatoria de alumnos

Cuando una edición entra en etapa de convocatoria:

- las ONGs reciben una invitación
- y convocan a sus alumnos a registrarse en la plataforma

Los alumnos realizan:

- registro inicial
- carga de datos
- y solicitud de inscripción

Posteriormente:

- la ONG valida qué alumnos quedan efectivamente aprobados para participar

Estados preliminares posibles del participante:

- Registrado
- Pendiente validación ONG
- Aprobado
- Rechazado
- Asignado a equipo
- Activo
- Finalizado

## 10. Empresas y mentores

### Convocatoria de empresas

Las empresas del ecosistema POLO participan mediante referentes institucionales. Cada empresa puede tener:

- uno o varios referentes
- y múltiples mentores

### Convocatoria de mentores

Las empresas convocan internamente a empleados para participar como mentores. Los mentores:

- se registran en la plataforma
- completan información básica
- y luego son validados

Estados preliminares posibles del mentor:

- Registrado
- Pendiente validación
- Aprobado
- Asignado
- Activo
- Finalizado

## 11. Ciclo de vida de una edición

Estados preliminares de la edición:

- Planificada
- Convocatoria abierta
- Armado de equipos
- Activa
- En evaluación / cierre
- Finalizada
- Archivada (opcional)

### Detalle de etapas

#### Planificada

Se define:

- nombre
- fechas
- proyectos posibles
- hitos
- convocatorias

#### Convocatoria abierta

Se habilita:

- inscripción de alumnos
- inscripción de mentores

#### Armado de equipos

Se conforman:

- equipos
- asignaciones
- proyectos
- mentores

#### Activa

El acelerador comienza formalmente. Durante esta etapa:

- los mentores realizan seguimiento
- cargan avances
- reportan alertas
- y acompañan a los equipos

#### En evaluación / cierre

Participan jurados o veedores externos. Se revisan:

- proyectos
- participación
- cumplimiento
- entregables

#### Finalizada

Se cierra la edición:

- se emiten diplomas
- se consolidan resultados
- y se habilita acceso histórico

#### Archivada (opcional)

Estado histórico de solo lectura.

## 12. Equipos y proyectos

Antes del inicio de la edición:

- se crean equipos
- se asignan participantes
- se asignan mentores
- y se asigna un proyecto

Estados preliminares de proyecto:

- Disponible
- Asignado
- En desarrollo
- Presentado
- Finalizado

Estados preliminares de equipo:

- En armado
- Activo
- Con alertas
- Finalizado

## 13. Seguimiento y monitoreo operativo

Durante la etapa activa:

- los mentores cargan información sobre participantes y equipos
- los referentes ONG pueden registrar observaciones
- y los admins visualizan el estado general del programa

Información preliminar de seguimiento:

- Participación
- Asistencia
- Participación general
- Cumplimiento de hitos
- Observaciones del mentor
- Alertas
- Estado general

El estado general inicialmente podría ser:

- manual / subjetivo
- definido por mentor o admin

Más adelante podría evolucionar a:

- cálculo automático basado en métricas

## 14. Jurados y evaluación final

En la etapa de cierre aparece la figura del:

- Jurado
- Veedor
- Evaluador

Estos usuarios:

- pueden pertenecer a empresas o instituciones educativas
- y participan de la evaluación final de proyectos

Funcionalmente podrían modelarse como:

- un tipo de usuario similar a Mentor, pero con permisos distintos

## 15. Diplomas y certificaciones

Al finalizar:

- los mentores validan qué participantes completaron correctamente el programa
- y se generan diplomas para:
  - participantes
  - mentores
  - jurados

## 16. Acceso posterior para empresas

Una vez finalizada la edición, las empresas participantes podrían acceder a:

- alumnos participantes
- proyectos realizados
- nivel de participación
- historial dentro del acelerador

Esto podría convertirse más adelante en:

- una bolsa de talento
- scouting de perfiles
- o base de recruiting del ecosistema

## 17. Procesos manuales actuales a digitalizar prioritariamente

Los principales procesos actualmente manuales son:

- convocatoria de alumnos
- validación de participantes
- convocatoria de mentores
- asignación de equipos
- asignación de proyectos
- seguimiento operativo
- carga de observaciones
- validación final
- emisión de diplomas
- trazabilidad general del programa

## 18. Formato de registro

### MVP

Registro simple mediante:

- email
- contraseña
- nombre/apellido

Los usuarios podrán registrarse mediante:

- invitación
- o formulario abierto según el tipo de convocatoria

La validación final será manual por parte de Admin/ONG/Empresa.

## 19. Ciclo de vida de una edición en el MVP

Estados iniciales MVP:

- Planificada
- Convocatoria abierta
- Activa
- En cierre
- Finalizada
- Archivada (opcional)

Los cambios de estado serán manuales por parte de Admin.

## 20. Estados de proyectos dentro de una edición (MVP)

- Disponible
- Asignado
- En desarrollo
- Presentado
- Finalizado

No habrá automatizaciones entre estados.

## 21. Dependencias entre hitos

### MVP

No.

Los hitos funcionarán inicialmente como:

- fechas de referencia
- entregables
- y seguimiento visual

No bloquearán funcionalidades ni flujos.

## 22. Asistencia y participación

### MVP simplificado

La información será:

- manual
- subjetiva
- y cargada principalmente por Mentores

No habrá cálculo automático.

Los Mentores podrán registrar:

- asistencia
- observaciones
- participación general
- alertas

## 23. Validaciones críticas de datos

### MVP

#### Participantes

- un participante pertenece a una sola ONG
- puede participar en múltiples ediciones futuras
- solo puede estar en un equipo por edición

#### Mentores

- pueden participar en múltiples equipos

#### Empresas

- pueden tener múltiples referentes y mentores

#### Proyectos

- inicialmente pueden repetirse entre equipos

## 24. Estado general de equipo y proyecto

### MVP

El estado será:

- manual
- definido por Mentor o Admin

No habrá scoring automático ni cálculo inteligente.

Estados sugeridos de equipo:

- Activo
- Con alertas
- Finalizado

## 25. Procesos manuales prioritarios para el MVP

Prioridad MVP:

- registro de participantes
- validación de alumnos y mentores
- armado de equipos
- asignación de proyectos
- seguimiento manual
- observaciones
- visualización general de avance
- cierre de edición
- emisión de diplomas

## 26. Cómo se arman los equipos

### MVP

El armado será manual por parte de Admin. El Admin:

- crea equipos
- asigna participantes
- asigna mentores
- asigna proyecto

No habrá matching automático.

## 27. Qué hace el Jurado

### MVP

El Jurado tendrá un rol de visualización/evaluación simple. Podrá:

- visualizar proyectos
- cargar observaciones finales
- participar del cierre

No habrá scoring complejo inicialmente.

## 28. Diplomas

### MVP

Los diplomas:

- se habilitan manualmente
- luego del cierre de edición

No habrá generación automática avanzada inicialmente.

## 29. Acceso de empresas a participantes

### MVP

Luego de finalizada la edición, las empresas participantes podrán visualizar:

- participantes
- proyectos
- equipos
- participación general

No habrá funcionalidades avanzadas de recruiting ni exportaciones inicialmente.

## 30. Notificaciones

### MVP

Inicialmente:

- solo emails básicos/manuales

No habrá motor complejo de automatizaciones.

## 31. Reporting

### MVP

El reporting será simple:

- participantes por edición
- mentores por edición
- empresas que aportaron mentores
- ONG que aportaron alumnos
- equipos activos
- proyectos
- estado general
- seguimiento básico

Sin dashboards analíticos avanzados.

## 32. Fuera de alcance en esta etapa

Para esta versión preliminar del alcance, se considera fuera de alcance:

- definición técnica de arquitectura
- planificación del proyecto
- diseño detallado de base de datos
- definición exhaustiva de permisos y seguridad
- diseño de UX/UI
- integraciones con sistemas externos
- automatizaciones avanzadas
- definición detallada de métricas o analítica avanzada

Estos aspectos deberán ser trabajados por el equipo en etapas posteriores.

## 33. Criterios orientativos para una primera versión

A modo orientativo, una primera versión funcional de la plataforma debería permitir al menos:

- administrar usuarios
- diferenciar tipos de usuario
- administrar ediciones
- administrar proyectos por edición
- administrar equipos
- asociar participantes y mentores a equipos
- asignar proyectos a equipos
- definir hitos y entregas por edición
- brindar consultas básicas de seguimiento según el rol del usuario

## 34. Próximos pasos sugeridos

A partir de este alcance funcional preliminar, se propone que el equipo avance luego con:

1. validación del alcance
2. identificación de dudas y supuestos
3. análisis detallado de reglas de negocio
4. definición de casos de uso y flujos
5. priorización de funcionalidades
6. definición del MVP
7. planificación e implementación

## 35. Observaciones finales

Este documento busca dejar establecida una base funcional inicial sobre la cual el equipo pueda trabajar con mayor claridad.

No pretende reemplazar el análisis completo posterior, sino servir como punto de partida para ordenar la conversación, alinear criterios y delimitar qué tipo de solución se espera construir.

Esto tiene una ventaja muy importante: les está dejando un MVP administrable. Y eso evita caer en workflows complejos, automatizaciones tempranas, permisos imposibles, analytics prematuros y sobreingeniería. Porque hoy el verdadero valor del producto es ordenar la operación, centralizar información y dar trazabilidad básica. No IA. No matching. No scoring. No automatizaciones enterprise todavía.

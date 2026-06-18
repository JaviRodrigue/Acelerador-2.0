Diseño General
Estilo
Modern SaaS Dashboard
Minimalista
Mucho espacio en blanco
Bordes suaves
Componentes consistentes
Navegación intuitiva

Inspiración:

Notion
Linear
Stripe Dashboard
Vercel Dashboard
Asana
Tecnologías Frontend
Next.js
React
TypeScript
TailwindCSS
shadcn/ui
Lucide Icons
Layout General
Estructura

Pantalla dividida en:

Sidebar izquierda

Ancho fijo.

Contiene:

Logo
Menú principal
Perfil usuario
Header superior

Contiene:

Título de página
Breadcrumb
Avatar usuario
Área principal

Contiene:

Métricas
Formularios
Tablas
Cards
Sidebar
Elementos

Dashboard

Ediciones

ONGs

Equipos

Seguimiento

Perfil

Comportamiento

Elemento activo:

Fondo indigo suave
Texto destacado

Hover:

Fondo gris claro
Dashboard
Encabezado

Título:

"Dashboard"

Subtítulo:

"Resumen general del programa"

Cards de métricas

Diseño:

4 columnas desktop
2 columnas tablet
1 columna mobile

Cada card contiene:

Icono
Valor principal
Descripción
Indicador de crecimiento

Ejemplos:

ONGs activas

Valor grande.

Ejemplo:

12

Texto secundario:

"+3 este mes"

Ediciones

Valor grande.

Ejemplo:

2

Texto secundario:

"1 activa"

Equipos

Valor grande.

Ejemplo:

18

Texto secundario:

"+4 este mes"

Mentores

Valor grande.

Ejemplo:

24

Texto secundario:

"6 disponibles"

Estado de edición

Card principal.

Debe mostrar:

Nombre edición
Estado actual
Barra de progreso
Timeline

Etapas:

Planificación
Convocatoria
Equipos
Ejecución
Evaluación
Cierre

Estado visual:

Completada:

Check
Color verde

Actual:

Indigo

Pendiente:

Gris
Pantalla Ediciones
Header

Título:

"Ediciones"

Botón:

"Nueva edición"

Buscador

Placeholder:

"Buscar edición..."

Filtros
Estado
Año
Grid de ediciones

Cada edición debe renderizarse como card.

Contenido:

Nombre
Estado
Fecha inicio
Fecha fin
Equipos asignados
Acciones

Botón menú contextual.

Opciones:

Ver
Editar
Duplicar
Archivar
Modal Nueva Edición
Campos

Nombre

Descripción

Fecha inicio

Fecha fin

Estado inicial

Acciones

Cancelar

Crear edición

Pantalla ONGs
Header

Título:

"ONGs"

Botón:

"Nueva ONG"

Tabla

Columnas:

Nombre

Responsable

Email

Estado

Fecha ingreso

Acciones

Estados

Badge visual:

Activa

Pendiente

Rechazada

Egresada

Pantalla Equipos
Header

Título:

"Equipos"

Botón:

"Nuevo equipo"

Vista Cards

Cada equipo muestra:

Nombre

Mentor

ONG

Cantidad integrantes

Estado

Estados

Activo

Pausado

Finalizado

Pantalla Seguimiento
Vista Kanban

Columnas:

Sin iniciar

En progreso

En revisión

Completado

Tarjeta

Debe contener:

Nombre tarea

Equipo

Responsable

Fecha límite

Porcentaje avance

Perfil
Información personal

Avatar

Nombre

Apellido

Email

Cargo

Configuración

Cambiar contraseña

Notificaciones

Idioma

Tema

Componentes UI
Botones

Primario:

Indigo
Texto blanco

Secundario:

Borde gris

Ghost:

Sin fondo
Inputs
Altura 40px
Radius 8px
Selects

Mismo estilo que inputs.

Cards
Fondo blanco
Radius 12px
Shadow suave
Tablas
Header gris claro
Hover fila
Badges

Estados:

Verde
Amarillo
Rojo
Azul
Responsive
Desktop

Sidebar visible.

Grid 4 columnas.

Tablet

Sidebar colapsable.

Grid 2 columnas.

Mobile

Sidebar drawer.

Grid 1 columna.

Header compacto.

Tablas con scroll horizontal.

Animaciones

Duración:

150ms a 250ms

Usar:

Fade
Scale
Slide

Evitar animaciones excesivas.

Accesibilidad
Navegación teclado
Focus visible
Contraste AA
Labels en formularios
Estados de error claros
Modo Oscuro

Implementar soporte completo.

Mantener:

Contraste elevado
Colores consistentes
Componentes equivalentes al modo claro
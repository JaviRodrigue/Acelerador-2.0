Vista principal: Perfil de Usuario

Fondo general de la pantalla: Gris azulado muy claro.

Cabecera de la vista:

Título ("Perfil" o "Mi Cuenta"): Texto grande y en negrita, color azul muy oscuro casi negro, ubicado a la izquierda.

Componente Botón de acción: Ubicado a la derecha de la cabecera (ej. un botón para editar).

Contiene un diseño estructurado con una o varias Tarjetas de información (generalmente una principal arriba o a la izquierda, y otra secundaria con detalles técnicos).

Componente: Botón de acción principal ("Editar perfil")

Estructura: Botón rectangular con bordes redondeados.

Colores: Fondo sólido color violeta/lavanda vibrante.

Texto: "Editar perfil", en color blanco y fuente de peso medio/negrita.

Componente: Tarjeta de información principal (Cabecera)

Contenedor base: Fondo blanco, esquinas redondeadas y un borde color gris muy claro.

Contiene el Componente Avatar: Ubicado centrado en la parte superior o alineado a la izquierda junto al texto.

Contiene los datos personales (firstName, lastName, fullName, email):

Nombre completo (ej. "Juan Rueda"): Texto grande y en negrita, color azul oscuro/negro.

Correo electrónico: Texto de tamaño normal, color gris azulado, ubicado justo debajo del nombre.

Contiene el Componente Chip de estado: Ubicado en la esquina superior derecha o al lado del nombre, representando la propiedad active.

Componente: Avatar (avatarUrl)

Estructura: Contenedor circular.

Contenido dinámico:

Si la URL existe: Muestra la imagen de perfil recortada en círculo.

Si es null: Muestra un círculo con fondo violeta claro/lavanda (haciendo juego con el color principal de la app) y las iniciales del usuario (ej. "JR") en texto violeta vibrante o blanco en el centro.

Componente: Tarjeta de detalles de la cuenta

Contenedor base: Fondo blanco, esquinas redondeadas y un borde color gris muy claro (puede ser una sección separada o estar debajo de la información principal).

Contiene una lista de atributos del sistema distribuidos en filas o grilla:

Roles (roles): Etiqueta "Roles asignados" en texto pequeño gris, seguido de uno o varios Componentes Chip de rol.

Fecha de registro (createdAt): Etiqueta "Miembro desde" en texto pequeño gris, seguido de la fecha formateada (ej. "02/07/2026") en texto normal color azul oscuro/negro.

Identificador (id): Etiqueta "ID de Usuario" con el string UUID debajo en una tipografía un poco más pequeña o en un tono gris más claro, indicando que es un dato técnico.

Componente: Chip de estado de cuenta (active)

Estructura: Forma de píldora (ovalada) estándar del sistema.

Variantes booleanas:

Activa (true): Fondo verde agua muy claro / Texto verde esmeralda (similar al estado "Activo" o "Aprobada" de las ONGs).

Inactiva (false): Fondo gris claro / Texto gris oscuro (similar al estado "Finalizada", o alternativamente un fondo rojo/rosa pálido si requiere atención).

Componente: Chip de rol (roles)

Estructura: Forma de píldora (ovalada) un poco más pequeña que la de estado.

Colores: Para diferenciarlos de los estados del sistema, usarían el color primario de la marca. Fondo violeta muy claro (lavanda) / Texto violeta vibrante. Si hay múltiples roles (ej. "Admin", "Mentor"), se muestran uno al lado del otro.
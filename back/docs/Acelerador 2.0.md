¿Que formato de registro quieren implementar?

¿Cuál es el ciclo de vida de una edición? Más allá de las fechas de inicio y fin, ¿existen estados como "Planificación", "Activa", "Finalizada" o "Archivada"?

- mismo caso para los proyectos, cuales son los estados que puede tomar dentro del sistema dentro de la edición?

¿Existen dependencias entre hitos? ¿Es necesario completar un hito para poder avanzar al siguiente, o son simplemente fechas de referencia?

¿Cómo se cuantifica la "asistencia" y "participación general"? ¿Se basa en el cumplimiento de hitos, en una carga manual de los mentores, o en la interacción con la plataforma?  
¿Cuáles son las validaciones críticas de datos? Por ejemplo, ¿un participante puede pertenecer a más de una ONG?  
¿Cómo se define el "Estado General" de un equipo o proyecto? ¿Es un cálculo automático basado en hitos completados o una evaluación subjetiva del mentor?

¿Existen procesos manuales actuales que deban digitalizarse prioritariamente? cual seria el flujo de trabajo?

# **Respuestas funcionales preliminares — Flujo operativo del Acelerador**

## **1\. Flujo general operativo del programa**

**El Acelerador funciona por ediciones.**

**Cada edición atraviesa distintas etapas operativas:**

* **Planificación**  
* **Convocatoria**  
* **Armado de equipos**  
* **Ejecución / Acelerador activo**  
* **Evaluación y cierre**  
* **Finalización**

---

# **2\. ONG y Participantes**

## **Alta de ONG**

**El proceso comienza cuando una ONG se acerca al programa y demuestra interesa sobre la iniciativa.**

**Un Admin del sistema valida si la ONG puede participar del Acelerador.**

**Una vez aprobada:**

* **se registra la ONG,**  
* **y se cargan uno o más referentes responsables.**

### **Nueva entidad detectada**

* **ONG**  
* **Referente ONG**

---

## **Convocatoria de alumnos**

**Cuando una edición entra en etapa de convocatoria:**

* **las ONGs reciben una invitación,**  
* **y convocan a sus alumnos a registrarse en la plataforma.**

**Los alumnos realizan:**

* **registro inicial,**  
* **carga de datos,**  
* **y solicitud de inscripción.**

**Posteriormente:**

* **la ONG valida qué alumnos quedan efectivamente aprobados para participar.**

### **Estados preliminares posibles del participante**

* **Registrado**  
* **Pendiente validación ONG**  
* **Aprobado**  
* **Rechazado**  
* **Asignado a equipo**  
* **Activo**  
* **Finalizado**

---

# **3\. Empresas y Mentores**

## **Convocatoria de empresas**

**Las empresas del ecosistema POLO participan mediante referentes institucionales.**

**Cada empresa puede tener:**

* **uno o varios referentes,**  
* **y múltiples mentores.**

---

## **Convocatoria de mentores**

**Las empresas convocan internamente a empleados para participar como mentores.**

**Los mentores:**

* **se registran en la plataforma,**  
* **completan información básica,**  
* **y luego son validados.**

### **Estados preliminares posibles del mentor**

* **Registrado**  
* **Pendiente validación**  
* **Aprobado**  
* **Asignado**  
* **Activo**  
* **Finalizado**

---

# **4\. Ciclo de vida de una edición**

## **Estados preliminares de la edición**

### **Planificada**

**Se define:**

* **nombre,**  
* **fechas,**  
* **proyectos posibles,**  
* **hitos,**  
* **convocatorias.**

### **Convocatoria abierta**

**Se habilita:**

* **inscripción de alumnos,**  
* **inscripción de mentores.**

### **Armado de equipos**

**Se conforman:**

* **equipos,**  
* **asignaciones,**  
* **proyectos,**  
* **mentores.**

### **Activa**

**El acelerador comienza formalmente.**

**Durante esta etapa:**

* **los mentores realizan seguimiento,**  
* **cargan avances,**  
* **reportan alertas,**  
* **y acompañan a los equipos.**  
* 

### **En evaluación / cierre**

**Participan jurados o veedores externos.** 

**Ejemplo de evaluacion [ARCHIVO](https://docs.google.com/spreadsheets/d/1s-G_70moxaVKsP3XBI2PmgyzLu37VKNM/edit?gid=1721588712#gid=1721588712)**

**Se revisan:**

* **proyectos,**  
* **participación,**  
* **cumplimiento,**  
* **entregables.**

### **Finalizada**

**Se cierra la edición:**

* **se emiten diplomas,**  
* **se consolidan resultados,**  
* **y se habilita acceso histórico.**

### **Archivada (opcional)**

**Estado histórico de solo lectura.**

---

# **5\. Equipos y proyectos**

**Antes del inicio de la edición:**

* **se crean equipos,**  
* **se asignan participantes,**  
* **se asignan mentores,**  
* **y se asigna un proyecto.**

---

## **Estados preliminares de proyecto**

* **Disponible**  
* **Asignado**  
* **En desarrollo**  
* **Presentado**  
* **Finalizado**

---

## **Estados preliminares de equipo**

* **En armado**  
* **Activo**  
* **Con alertas**  
* **Finalizado**

---

# **6\. Seguimiento y monitoreo**

**Durante la etapa activa:**

* **los mentores cargan información sobre participantes y equipos,**  
* **los referentes ONG pueden registrar observaciones,**  
* **y los admins visualizan el estado general del programa.**

---

## **Información preliminar de seguimiento**

### **Participación**

**Podría contemplar:**

* **asistencia,**  
* **participación general,**  
* **cumplimiento de hitos,**  
* **observaciones del mentor,**  
* **alertas,**  
* **estado general.**

### **Estado general**

**Inicialmente podría ser:**

* **manual / subjetivo,**  
* **definido por mentor o admin.**

**Más adelante podría evolucionar a:**

* **cálculo automático basado en métricas.**

---

# **7\. Jurados y evaluación final**

**En la etapa de cierre aparece la figura del:**

* **Jurado,**  
* **Veedor,**  
* **o Evaluador.**

**Estos usuarios:**

* **pueden pertenecer a empresas o instituciones educativas,**  
* **y participan de la evaluación final de proyectos.**

**Funcionalmente podrían modelarse como:**

* **un tipo de usuario similar a Mentor,**  
* **pero con permisos MISMO ~~distintos~~.**

---

# **8\. Diplomas y certificaciones**

**Al finalizar:**

* **los mentores validan qué participantes completaron correctamente el programa,**  
* **y se generan diplomas para:**  
  * **participantes,**  
  * **mentores,**  
  * **jurados.**

---

# **9\. Acceso posterior para empresas**

**Una vez finalizada la edición:**  
 **las empresas participantes podrían acceder a:**

* **alumnos participantes,**  
* **proyectos realizados,**  
* **nivel de participación,**  
* **historial dentro del acelerador.**

**Esto podría convertirse más adelante en:**

* **una bolsa de talento,**  
* **scouting de perfiles,**  
* **o base de recruiting del ecosistema.**

---

# **10\. Procesos manuales actuales a digitalizar prioritariamente**

**Los principales procesos actualmente manuales son:**

* **convocatoria de alumnos,**  
* **validación de participantes,**  
* **convocatoria de mentores,**  
* **asignación de equipos,**  
* **asignación de proyectos,**  
* **seguimiento operativo,**  
* **carga de observaciones,**  
* **validación final,**  
* **emisión de diplomas,**  
* **trazabilidad general del programa.**

## **1\. ¿Qué formato de registro quieren implementar?**

### **MVP**

**Registro simple mediante:**

* **email**  
* **contraseña**  
* **nombre/apellido**

**Los usuarios podrán registrarse mediante:**

* **invitación,**  
* **o formulario abierto según el tipo de convocatoria.**

**La validación final será manual por parte de Admin/ONG/Empresa.**

---

# **2\. ¿Cuál es el ciclo de vida de una edición?**

### **Estados iniciales MVP**

* **Planificada**  
* **Convocatoria abierta**  
* **Activa**  
* **En cierre**  
* **Finalizada**  
* **Archivada (opcional)**

**Los cambios de estado serán manuales por parte de Admin.**

---

# **3\. Estados de proyectos dentro de una edición**

### **MVP**

* **Disponible**  
* **Asignado**  
* **En desarrollo**  
* **Presentado**  
* **Finalizado**

**No habrá automatizaciones entre estados.**

---

# **4\. ¿Existen dependencias entre hitos?**

### **MVP**

**No.**

**Los hitos funcionarán inicialmente como:**

* **fechas de referencia,**  
* **entregables,**  
* **y seguimiento visual.**

**No bloquearán funcionalidades ni flujos.**

---

# **5\. ¿Cómo se cuantifica asistencia y participación?**

### **MVP simplificado**

**La información será:**

* **manual,**  
* **subjetiva,**  
* **y cargada principalmente por Mentores.**

**No habrá cálculo automático.**

**Los Mentores podrán registrar:**

* **asistencia,**  
* **observaciones,**  
* **participación general,**  
* **alertas.**

---

# **6\. ¿Cuáles son las validaciones críticas?**

### **MVP**

## **Participantes**

* **un participante pertenece a una sola ONG**   
* **puede participar en múltiples ediciones futuras**  
* **solo puede estar en un equipo por edición**

## **Mentores**

* **pueden participar en múltiples equipos**

## **Empresas**

* **pueden tener múltiples referentes y mentores**

## **Proyectos**

* **inicialmente pueden repetirse entre equipos**

---

# **7\. ¿Cómo se define el estado general de equipo/proyecto?**

### **MVP**

**El estado será:**

* **manual,**  
* **definido por Mentor o Admin.**

**No habrá scoring automático ni cálculo inteligente.**

### **Estados sugeridos de equipo**

* **Activo**  
* **Con alertas**  
* **Finalizado**

---

# **8\. ¿Existen procesos manuales actuales a digitalizar prioritariamente?**

### **Sí. Prioridad MVP:**

* **registro de participantes**  
* **validación de alumnos y mentores**  
* **armado de equipos**  
* **asignación de proyectos**  
* **seguimiento manual**  
* **observaciones**  
* **visualización general de avance**  
* **cierre de edición**  
* **emisión de diplomas**

---

# **9\. ¿Cómo se arman los equipos?**

### **MVP**

**El armado será manual por parte de Admin.**

**El Admin:**

* **crea equipos,**  
* **asigna participantes,**  
* **asigna mentores,**  
* **asigna proyecto.**

**No habrá matching automático.**

---

# **10\. ¿Qué hace el Jurado?**

### **MVP**

**El Jurado tendrá un rol de visualización/evaluación simple.**

**Podrá:**

* **visualizar proyectos,**  
* **cargar observaciones finales,**  
* **participar del cierre.**

**No habrá scoring complejo inicialmente.**

---

# **11\. Diplomas**

### **MVP**

**Los diplomas:**

* **se habilitan manualmente,**  
* **luego del cierre de edición.**

**No habrá generación automática avanzada inicialmente.**

---

# **12\. Acceso de empresas a participantes**

### **MVP**

**Luego de finalizada la edición:**

* **las empresas participantes podrán visualizar:**  
  * **participantes,**  
  * **proyectos,**  
  * **equipos,**  
  * **participación general.**

**No habrá funcionalidades avanzadas de recruiting ni exportaciones inicialmente.**

---

# **13\. Notificaciones**

### **MVP**

**Inicialmente:**

* **solo emails básicos/manuales.**

**No habrá motor complejo de automatizaciones.**

---

# **14\. Reporting**

### **MVP**

**El reporting será simple:**

* **participantes por edición,**  
* **Mentores por edicion**  
* **Empresas que aportaron mentores**  
* **ONG que aportaron alumnos**  
* **equipos activos,**  
* **proyectos,**  
* **estado general,**  
* **seguimiento básico.**

**Sin dashboards analíticos avanzados.**

---

**Esto tiene una ventaja MUY importante:**

**👉 Les estás dejando un MVP administrable.**

**Y eso evita caer en:**

* **workflows complejos,**  
* **automatizaciones tempranas,**  
* **permisos imposibles,**  
* **analytics prematuros,**  
* **y sobreingeniería.**

**Porque hoy el verdadero valor del producto es:**

* **ordenar la operación,**  
* **centralizar información,**  
* **y dar trazabilidad básica.**

**No IA.**  
 **No matching.**  
 **No scoring.**  
 **No automatizaciones enterprise todavía.**


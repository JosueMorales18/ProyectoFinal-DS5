# EduCitas — Planificación del proyecto (documento único)

> Estado: **v1.0 consolidada para revisión del equipo**. Lo marcado con ⬜ es una decisión pendiente.
> Reúne en un solo documento la planificación general, el plan de contenido del curso, los wireframes, la base de datos y la API. Reemplaza a `planificacion_educitas.md`, `contenido_riesgos_naturales_educitas.md` y `base_de_datos_api_educitas.md`.
> Alcance de esta etapa: **solo planificación** (base de datos, API, sitio web y wireframe). No se programa todavía.

## 1. Resumen

**EduCitas** es un único sitio web de clases virtuales. Reúne cursos, tutorías, profesores y horarios. El contenido educativo sobre riesgos naturales (antes un sitio aparte, *AlertaNatural*) pasa a ser un curso más.

| Campo | Contenido |
|---|---|
| Nombre | EduCitas |
| Integrantes | Yanina Pérez, David Barria, Josué Morales, César Flores y Cristher Valdés |
| Objetivo | Ofrecer un sistema de clases virtuales donde los estudiantes se inscriben en cursos, ven su horario de clases y practican con quizzes |
| Perfiles | Administrador, tutor y estudiante |
| Curso destacado | "Prevención de riesgos naturales": 5 módulos, 10 lecciones y un quiz por módulo (sección 7) |
| Wireframes | 13 pantallas en Figma (sección 6) |
| Base de datos | 13 tablas, avaladas por el grupo (sección 8) |
| Tecnología | PHP + MySQL en XAMPP; HTML, CSS y JavaScript según los módulos del curso |

## 2. Requisitos del profesor y cómo se cumplen

| Requisito | Cómo se cumple |
|---|---|
| 3 perfiles: tutor, estudiante y administrador | Campo `rol` en `usuarios` y permisos por rol (sección 5) |
| Escenarios naturales de aprendizaje | Curso "Prevención de riesgos naturales" con módulos, lecciones, guías y quizzes. Los escenarios interactivos se eliminaron por falta de tiempo (decisión votada por el grupo) |
| Quiz interactivo | Pantallas de quiz, resultado y gestión de evaluaciones; tablas `evaluaciones`, `preguntas`, `opciones` e `intentos`, con intentos ilimitados |
| Tutorías | El tutor define la disponibilidad semanal y los cupos al crear el curso; el estudiante ve su horario de clases y el tutor ve sus sesiones y la asistencia en su perfil |
| Curso online | Catálogo, detalle de curso, lecciones con materiales, lecciones completadas e inscripciones |
| Dos sitios (tutoría y curso online) | Decisión del equipo: un solo sitio integrado, con las tutorías como sesiones dentro de los cursos, sobre una misma API y base de datos |
| Administrador: solo ve registros | Tres pestañas de solo lectura: usuarios, tutores y cursos registrados; sin eliminar. Se descartó "agregar tutores" (el profesor lo había pedido): el grupo votó que los tutores se registren desde el sitio |
| Entregables de esta etapa | Base de datos, API, sitio web y wireframe, sin código |

## 3. Decisiones tomadas

1. **Un solo sitio** con cursos y tutorías integrados: las tutorías son sesiones (horario y cupos) que el tutor define al crear el curso.
2. **AlertaNatural deja de ser un módulo.** Su contenido quedó integrado en los videos y PDF de los módulos; es contenido no editable, cargado en la base de datos.
3. **Base de datos y API compartidas**, con usuarios y roles como núcleo.
4. **El tutor crea el contenido** (cursos, lecciones y quizzes) y define la disponibilidad semanal y los cupos. El administrador no lo hace.
5. **El administrador tiene un alcance simple:** ver usuarios, tutores y cursos registrados en tablas de solo lectura. No agrega, no edita y no elimina.
6. **Nadie elimina registros.** Ningún rol tiene `DELETE` en la API. Las papeleras de Gestión de evaluaciones se mantienen porque solo quitan preguntas o quizzes que aún no se han guardado: nada se carga en la base de datos hasta que el tutor guarda la evaluación.
7. **Un tutor puede dar más de una materia** (relación muchos a muchos entre tutores y materias).
8. **Sin escenarios interactivos** por falta de tiempo (votado por el grupo).
9. **Quizzes con intentos ilimitados.** El resultado se calcula sobre 100 %, sin puntaje por pregunta, y el perfil muestra el último resultado de cada quiz hecho.
10. **Progreso por lecciones terminadas:** la lección se completa con el botón "Marcar como completada".
11. **Base de datos de 13 tablas, avalada por el grupo** (sección 8).
12. **Registro desde el sitio** para estudiantes y tutores (votado por el grupo).
13. **Descartado por no tener pantalla en el wireframe:** la página de Tutorías (lista de tutores, horarios y reserva), el formulario "Agregar tutor" y el quiz final.
14. **El estudiante queda en las sesiones del curso al inscribirse** (no hay reserva).
15. **Crear curso es una sola pantalla.** Su disponibilidad semanal define las horas en que se dan las clases del curso durante la semana y está sujeta a cambios.
16. **El catálogo busca por nombre y por materia** (ya agregado al wireframe).

## 4. Secciones del sitio

| Sección | Qué incluye | Quién la usa |
|---|---|---|
| Inicio | Presentación, cursos destacados, tarjetas de tutores con su materia y acceso a login | Todos |
| Acceso | Login y Registro (estudiante o tutor) | Todos |
| Cursos | Catálogo con búsqueda por nombre y por materia, detalle del curso, inscripción, lecciones y materiales | Estudiante, tutor |
| Contenido educativo | Quizzes por módulo con resultado y retroalimentación, dentro de cada curso | Estudiante |
| Mi perfil | Estudiante: mis cursos con progreso, horario de clases, lecciones completadas y último resultado de quizzes. Tutor: mis cursos, crear curso, gestión de evaluaciones, mis sesiones y asistencias | Estudiante, tutor |
| Administración | Tres pestañas de solo lectura: usuarios, tutores y cursos registrados | Administrador |

## 5. Roles y permisos

| Acción | Administrador | Tutor | Estudiante |
|---|---|---|---|
| Ver usuarios, tutores y cursos registrados | Sí | No | No |
| Eliminar registros | No | No | No |
| Crear cursos, lecciones, títulos de módulos y quizzes | No | Sí | No |
| Definir disponibilidad semanal y cupos (al crear el curso) | No | Sí | No |
| Ver sus sesiones y marcar asistencia | No | Sí | No |
| Inscribirse a cursos | No | No | Sí |
| Ver su horario de clases | No | No | Sí |
| Hacer quizzes, completar lecciones y ver su progreso | No | No | Sí |

Cualquier visitante puede registrarse como estudiante o tutor desde la pantalla Registro.

## 6. Wireframes (13 pantallas en Figma)

Lo que no tiene pantalla se descartó.

| # | Página | Elementos principales | Parte |
|---|---|---|---|
| 3 | Home | Hero con "Ver cursos", cursos destacados (tutor, materia y módulos), "Encuentra a tu tutor" con tarjetas de tutores | Home |
| 1 | Login | Correo, contraseña y botones Ingresar y Registro | Home |
| 2 | Registro | Nombre completo, cédula, tipo de usuario (estudiante o tutor), especialidad (si es tutor), correo, contraseña y confirmación | Home |
| 4 | Catálogo de cursos | Búsqueda por nombre y por materia, contador de cursos, tarjetas y estado "sin resultados" | Home |
| 13 | Administración | Tres pestañas de solo lectura: usuarios, tutores y cursos; estado de tabla vacía | Administrador |
| 6 | Perfil del estudiante | Mis cursos con progreso y próxima lección, horario de clases, lecciones completadas y último resultado de cada quiz | Perfiles |
| 8 | Perfil del tutor | Mis cursos con número de estudiantes y botón "Crear curso", mis sesiones y asistencias | Perfiles |
| 5 | Detalle de curso | Descripción, tutor, botón "Inscribirme" y contenido del curso (5 módulos con lecciones y quiz) | Curso online |
| 11 | Lección | Menú de los 5 módulos con progreso, visor de PDF o video, descarga, estado completada o pendiente, "Marcar como completada", Anterior, Siguiente y "Hacer evaluación" | Curso online |
| 7 | Quiz | Una pregunta a la vez con 4 opciones y botón "Siguiente" | Curso online |
| 12 | Resultado del quiz | Puntaje sobre 100 %, mensaje, retroalimentación por pregunta, "Intentar de nuevo" y "Volver a la lección" | Curso online |
| 9 | Crear curso | Nombre, descripción, módulos, subir PDF, crear evaluación, disponibilidad semanal y número de cupos | Curso online |
| 10 | Gestión de evaluaciones | Lista de quizzes del tutor, crear y editar quiz con sus preguntas y opciones (sin puntaje por pregunta) | Curso online |

### 6.1 Paleta de colores

| Color | Código HEX | Uso |
|---|---|---|
| Verde petróleo | `#164E52` | Color principal |
| Verde azulado | `#27877D` | Botones y enlaces |
| Verde suave | `#75B9A7` | Acentos y progreso |
| Arena dorada | `#E9B872` | Destacados |
| Gris verdoso | `#F3F7F4` | Fondo |
| Blanco | `#FFFFFF` | Tarjetas y superficies |

Criterio: predominio de fondos claros, verde petróleo como identidad principal y verde azulado para las acciones interactivas.

**Cambios ya aplicados al wireframe**
- [x] Un solo menú por rol (Inicio, Cursos, Mi perfil, Iniciar sesión), sin "Tutorías" y en español, en todas las pantallas.
- [x] Home: "Cursos destacados" y sin los enlaces "Ver horarios".
- [x] Login: sin "Recordarme" ni "¿Olvidaste tu contraseña?".
- [x] Catálogo: búsqueda por materia agregada.
- [x] Lección: botón "Marcar como completada", 5 módulos en el menú lateral y progreso coherente.
- [x] Gestión de evaluaciones: sin puntaje por pregunta.

## 7. Contenido del curso "Prevención de riesgos naturales"

### 7.1 Idea general

El curso lo crea el **tutor** y lo cursa el **estudiante**. El administrador solo ve que el curso está registrado.

| Campo | Propuesta |
|---|---|
| Nombre del curso | Prevención de riesgos naturales |
| Materia | Ciencias naturales |
| Público | Estudiantes inscritos en EduCitas |
| Objetivo | Que el estudiante identifique amenazas naturales, evalúe los riesgos de su entorno y prepare un plan de prevención para su familia y comunidad |
| Contenido de los módulos | Videos y PDF cargados en la base de datos, incluido el contenido de AlertaNatural. No se edita desde el sitio; los temas, eventos y contactos de emergencia los define quien carga el curso |
| Estructura | 5 módulos, 10 lecciones y 5 quizzes (uno por módulo) |

### 7.2 Módulos y lecciones

La tabla es una referencia de la estructura. Las lecciones se numeran del 1 al 10 en todo el curso.

| Módulo | Lección | Contenido de referencia | Tipo |
|---|---|---|---|
| 1. Comprender el riesgo | 1. Amenaza, vulnerabilidad y riesgo | Definiciones simples con ejemplos del día a día | Texto |
| | 2. Tipos de fenómenos naturales | Geológicos e hidrometeorológicos y su diferencia | Texto + infografía |
| | Quiz del módulo 1 | Conceptos básicos | Quiz |
| 2. Reconocer el entorno | 3. Mapa de amenazas de tu comunidad | Cómo identificar peligros en casa, escuela y barrio | Texto + actividad |
| | 4. Zonas seguras y rutas de evacuación | Zonas seguras, rutas y puntos de encuentro | Texto + guía |
| | Quiz del módulo 2 | Entorno y evacuación | Quiz |
| 3. Prepararnos para actuar | 5. El kit de emergencia | Qué lleva, cómo armarlo y cada cuánto revisarlo (lectura de 10 minutos) | Texto + PDF |
| | 6. Plan familiar de prevención | Punto de encuentro, contactos, roles, simulacro y necesidades especiales | Guía + plantilla |
| | Quiz del módulo 3 | Preparación | Quiz |
| 4. Responder con seguridad | 7. Qué hacer durante una emergencia | Qué hacer antes, durante y después de una emergencia natural | Texto + guía |
| | 8. Comunicación y primeros cuidados | Información confiable, números y entidades de emergencia y primeros cuidados básicos | Texto |
| | Quiz del módulo 4 | Respuesta ante emergencias | Quiz |
| 5. Construir resiliencia | 9. Recuperación y apoyo comunitario | Regreso seguro, revisión de daños y apoyo entre vecinos | Texto |
| | 10. Tu plan de prevención final | El estudiante arma su plan de prevención familiar y comunitario | Actividad |
| | Quiz del módulo 5 | Recuperación y resiliencia | Quiz |

### 7.3 Quizzes

- Hay **un quiz por módulo**, con 6 preguntas (borrador), de opción múltiple.
- Se muestra **una pregunta a la vez**, con 4 opciones y una sola correcta.
- Al terminar, el resultado muestra el puntaje (por ejemplo, "5 de 6"), el porcentaje sobre 100 % y la **retroalimentación de cada pregunta**. Los botones son "Intentar de nuevo" y "Volver a la lección".
- Los quizzes tienen **intentos ilimitados**: cada intento queda guardado y el perfil muestra el último resultado.
- Al quiz se llega con el botón "Hacer evaluación" de la lección o desde "Quiz del módulo" en el detalle del curso.
- El tutor crea y edita los quizzes en Gestión de evaluaciones.

### 7.4 Materiales

Los materiales (PDF, imágenes y videos, incluido lo reutilizado de AlertaNatural) se cargan en la base de datos y no se editan desde el sitio. El wireframe de la lección muestra un visor de PDF o video y el botón "Descargar PDF". Toda imagen lleva texto `alt`.

| Material (referencia) | Lección | Tipo |
|---|---|---|
| Infografía de tipos de fenómenos naturales | 2 | Imagen |
| Plantilla del mapa de amenazas de la comunidad | 3 | PDF |
| Guía de zonas seguras y rutas de evacuación | 4 | PDF |
| Lista del kit de emergencia | 5 | PDF |
| Plantilla del plan familiar | 6 | PDF |
| Guía de qué hacer durante una emergencia | 7 | PDF |

### 7.5 Progreso del estudiante

- **Lecciones:** el estudiante presiona "Marcar como completada" al final de la lección. El progreso del curso se muestra, por ejemplo, como "4 de 10 lecciones · 40 %".
- **Quizzes:** se muestra el último resultado de cada quiz, solo si el estudiante lo hizo.
- Ambos se ven en el **Perfil del estudiante**.

## 8. Base de datos (13 tablas, avaladas por el grupo)

### 8.1 Diagrama relacional

```mermaid
erDiagram
  usuarios ||--o{ tutor_materia : "enseña (profesor)"
  materias ||--o{ tutor_materia : "es impartida por"
  usuarios ||--o{ tutorias : "imparte (profesor)"
  materias ||--o{ tutorias : trata
  tutorias ||--o{ asistencias : tiene
  usuarios ||--o{ asistencias : "se inscribe (estudiante)"
  usuarios ||--o{ cursos : "crea (profesor)"
  materias |o--o{ cursos : clasifica
  cursos ||--o{ lecciones : contiene
  lecciones ||--o{ lecciones_completadas : "se completa"
  usuarios ||--o{ lecciones_completadas : "completa (estudiante)"
  cursos ||--o{ inscripciones : recibe
  usuarios ||--o{ inscripciones : "se matricula (estudiante)"
  cursos ||--o{ evaluaciones : tiene
  lecciones |o--o{ evaluaciones : "puede tener"
  evaluaciones ||--o{ preguntas : contiene
  preguntas ||--o{ opciones : ofrece
  evaluaciones ||--o{ intentos : registra
  usuarios ||--o{ intentos : "realiza (estudiante)"
```

### 8.2 Campos

En negrita están las llaves primarias.

| Grupo | Tabla | Campos |
|---|---|---|
| Núcleo | usuarios | **idUsuario**, rol (`estudiante`, `profesor`, `administrador`), nombre, correo, contrasenaHash, activo, cedula (solo estudiantes), observaciones (solo estudiantes) |
| Tutorías | materias | **idMateria**, nombre, descripcion |
| Tutorías | tutor_materia | **idProfesor** (FK a `usuarios`), **idMateria** (FK) — llave compuesta |
| Tutorías | tutorias | **idTutoria**, idProfesor (FK a `usuarios`), idMateria (FK), nombre, descripcion, diaInicio, diaFinalizacion, hora, cupo |
| Tutorías | asistencias | **idTutoria** (FK), **idUsuario** (FK a `usuarios`, estudiante), **fecha**, estado — llave compuesta |
| Cursos | cursos | **idCurso**, idProfesor (FK a `usuarios`), idMateria (FK), nombre, descripcion, imagen, destacado, publicado |
| Cursos | lecciones | **idLeccion**, idCurso (FK), modulo (número 1 a 5), orden, titulo, tipo (`modulo` para el encabezado; para lecciones, su formato), contenido, urlMaterial |
| Cursos | lecciones_completadas | **idLeccion** (FK), **idUsuario** (FK a `usuarios`, estudiante), fecha — llave compuesta |
| Cursos | inscripciones | **idCurso** (FK), **idUsuario** (FK a `usuarios`, estudiante), fecha — llave compuesta |
| Evaluación | evaluaciones | **idEvaluacion**, idCurso (FK), idLeccion (FK, opcional), nombre, descripcion |
| Evaluación | preguntas | **idPregunta**, idEvaluacion (FK), orden, enunciado |
| Evaluación | opciones | **idOpcion**, idPregunta (FK), texto, esCorrecta, retroalimentacion |
| Evaluación | intentos | **idIntento**, idEvaluacion (FK), idUsuario (FK a `usuarios`, estudiante), puntaje, total, fecha |

### 8.3 Notas

- **Normalización:** la base está en tercera forma normal. Excepciones aceptadas para ahorrar tablas: `cedula` y `observaciones` quedan vacíos si el usuario no es estudiante; `evaluaciones.idCurso` junto a `idLeccion` (el quiz final no tiene lección); e `intentos.total` (guarda cuántas preguntas tenía el quiz en ese momento).
- El "tutor" del plan es el usuario con rol `profesor`.
- Las llaves foráneas que dicen "estudiante" deben apuntar a un usuario con rol `estudiante`; la API valida el rol antes de guardar.
- **Módulos:** cada módulo tiene una fila de encabezado en `lecciones` con `tipo = 'modulo'`, `orden = 0` y el título del módulo en `titulo`. Las lecciones del módulo llevan el mismo número en `modulo`. El tutor edita el título con el mismo `PUT /lecciones/{id}` de cualquier lección, sin tabla nueva.
- `evaluaciones.idLeccion` vacío significa quiz que no pertenece a una lección.
- **Intentos ilimitados:** cada intento crea una fila en `intentos`; el perfil muestra el último.
- **Nadie elimina registros:** se usan `activo`, `publicado` y `estado` para ocultar o cerrar.
- **Asistencias:** una fila por estudiante, tutoría y fecha. Valores de `estado`: `reservada` (se crea cuando el estudiante se inscribe al curso), `asistio` y `no_asistio` (los marca el tutor después de la sesión). Los cupos ocupados son las filas de esa tutoría y fecha. ⬜ Ver ajuste 4 de la sección 12.
- Un profesor solo puede crear tutorías de materias que tenga en `tutor_materia`.

### 8.4 Progreso (calculado, no guardado)

El porcentaje del curso se calcula al pedirlo. Las filas de encabezado de módulo no cuentan como lecciones:

```sql
SELECT ROUND(100 * SUM(lc.idLeccion IS NOT NULL) / COUNT(*)) AS progreso
FROM lecciones l
LEFT JOIN lecciones_completadas lc
       ON lc.idLeccion = l.idLeccion AND lc.idUsuario = ?
WHERE l.idCurso = ? AND l.tipo <> 'modulo';
```

Se recomienda crear un índice en cada llave foránea (`idCurso`, `idProfesor`, `idEvaluacion`, etc.).

## 9. API (propuesta)

Códigos de respuesta a usar: 200, 201, 400, 401/403, 404 y 409. **No hay endpoints `DELETE` para ningún rol.**

| Área | Endpoint | Rol | Notas |
|---|---|---|---|
| Auth | `POST /auth/login`, `GET /auth/me` | Todos | Valida credenciales y rol |
| Auth | `POST /auth/registro` | Todos | Crea una cuenta de estudiante o de tutor |
| Admin | `GET /admin/usuarios` | Administrador | Usuarios registrados, solo lectura |
| Admin | `GET /admin/tutores` | Administrador | Profesores con sus materias, solo lectura |
| Admin | `GET /admin/cursos` | Administrador | Cursos registrados, solo lectura |
| Público | `GET /cursos` | Todos | Catálogo; filtros por nombre (`q`) y por materia (`materia`) |
| Público | `GET /cursos/{id}`, `GET /tutores`, `GET /materias` | Todos | Los tutores se listan con sus materias |
| Tutorías | `GET /tutorias/mias` | Estudiante / Tutor | Horario de clases del estudiante o sesiones del tutor |
| Tutorías | `POST /tutorias` | Tutor | Se usa al crear el curso: día, hora y cupo de la disponibilidad semanal |
| Tutorías | `PUT /asistencias/{idTutoria}/{fecha}` | Tutor | Marca `asistio` o `no_asistio` |
| Cursos | `POST /cursos`, `PUT /cursos/{id}` | Tutor | |
| Cursos | `GET /cursos/{id}/lecciones`, `POST` y `PUT` de lecciones | Autenticado / Tutor | Lecciones agrupadas por módulo, con su material; el `PUT` también edita el título de un módulo (fila `tipo = 'modulo'`) |
| Cursos | `POST /lecciones/{id}/completar` | Estudiante | Botón "Marcar como completada"; exige inscripción en el curso |
| Cursos | `POST /inscripciones`, `GET /inscripciones/mias` | Estudiante | Al inscribirse, el estudiante queda en las sesiones del curso (409 si el cupo está lleno); devuelve el progreso |
| Evaluación | `GET /evaluaciones/{id}`, `POST /evaluaciones`, `PUT /evaluaciones/{id}` | Estudiante / Tutor | Quiz con preguntas y opciones; el tutor lo crea y lo edita en Gestión de evaluaciones |
| Evaluación | `POST /evaluaciones/{id}/intentos`, `GET /intentos/mios` | Estudiante | Calcula el puntaje sobre 100 %, guarda el historial y devuelve el último resultado por quiz |

Con PHP, cada endpoint es un archivo o ruta que usa consultas preparadas (PDO), devuelve JSON con los códigos indicados y valida el rol del usuario antes de responder.

Estructura de carpetas propuesta (en `htdocs`): `index.html` y páginas, `css/`, `js/`, `img/`, `api/` (`conexion.php` y un archivo por área) y `sql/esquema.sql`.

## 10. Tecnologías (según los módulos del curso)

| Capa | Tecnología | Módulo | Uso en EduCitas |
|---|---|---|---|
| Diseño y planificación | Wireframes, paleta de colores en la rueda de color, reglas de diseño (3 clics, coherencia, retroalimentación) | 1 | Wireframes de cada página y guía visual del sitio |
| Control de versiones | Git y GitHub: repositorio, ramas, commits pequeños, `pull` antes de trabajar | 2 | Una rama por parte del reparto |
| Estructura | HTML5 semántico: `header`, `nav`, `section`, `aside`, `footer`; tablas, listas, imágenes con `alt` | 3 | Páginas del sitio y tablas de administración |
| Formularios | `form`, `input`, `select`, `textarea`, `datalist`, `fieldset`, `output`; validación con `required`, `pattern`, `min`/`max` | 4 | Login, registro, crear curso, gestión de quizzes |
| Estilos | CSS externo, selectores, modelo de caja, Flexbox y CSS Grid, posicionamiento, estados de enlace, diseño responsive | 5 | Estilo único para todo el sitio, con variables de color |
| Lógica en el navegador | JavaScript: funciones, condicionales, ciclos, arreglos (`map`, `filter`, `reduce`), DOM, eventos, JSON, `fetch`, Form API | 6 | Consumo de la API, quizzes con puntaje y marcar lecciones completadas |
| Servidor y base de datos | **PHP** con **MySQL**, ejecutados en **XAMPP** (Apache + MySQL) | 3 | API REST en JSON y base de datos del sitio |

Notas:
- Decisión del equipo: **PHP + MySQL (XAMPP)**. Los módulos no enseñan el motor de base de datos ni cómo construir la API, así que esta parte se apoya en la elección del equipo.
- La API se diseña como **REST con respuestas en JSON**, algo que el módulo 6 cubre al consumirla con `fetch`.
- La API también valida lo que llega y aplica los permisos por rol, además de las validaciones del formulario en el navegador.

## 11. Reparto de trabajo (4 partes)

Cada parte se entrega como **wireframe + tablas + endpoints**.

| Parte | Qué cubre | Tablas | Responsable |
|---|---|---|---|
| 1. Home | Home, login, registro y catálogo público | cursos, materias, usuarios | ⬜ |
| 2. Administrador | Pestañas de usuarios, tutores y cursos (solo lectura) | usuarios, tutor_materia, cursos (lectura) | ⬜ |
| 3. Perfiles (tutor y estudiante) | Paneles con horario, sesiones y asistencia; puede quedar junto con el Home | inscripciones, lecciones_completadas, tutorias, asistencias, intentos (lectura) | ⬜ |
| 4. Curso online | Detalle de curso, lección, quiz y resultado, crear curso y gestión de evaluaciones | cursos, tutorias, lecciones, lecciones_completadas, evaluaciones, preguntas, opciones, intentos | ⬜ |

Los responsables se asignan más adelante; esa decisión se aplazó.

## 12. Pendientes

**Decisiones**
1. ⬜ Asignar las 4 partes entre los 5 integrantes (aplazado); definir cómo se reparte la parte extra, por ejemplo con una parte compartida.
2. ⬜ Definir el porcentaje mínimo para "Aprobado" al implementar el resultado del quiz (el de la pantalla es representativo).
3. ⬜ Redactar las preguntas de los quizzes (6 por quiz, con retroalimentación) al empezar a levantar la base de datos; se asignará a un integrante.

**Ajustes a la base de datos, sin tablas nuevas, para que cuadre con el wireframe (a confirmar por el equipo)**
4. ⬜ `tutorias.idCurso`: sin este campo no se sabe qué sesiones pertenecen al curso en el que se inscribe el estudiante. Además, sin pantalla de reserva ni de cancelar, `asistencias.estado` queda en `reservada`, `asistio` y `no_asistio` (`cancelada` ya no se usa).
5. ⬜ `tutorias.diaSemana` (1 a 7): la cuadrícula lunes a viernes de Crear curso necesita el día de la semana; hoy `tutorias` solo guarda un rango de fechas y una hora.
6. ⬜ Registro: "Especialidad" es texto libre y no tiene campo (se eliminó al normalizar). Usar una selección de materias (`tutor_materia`) o agregar el campo. La cédula se pide a todos, pero la base la guarda solo para estudiantes.

**Wireframe**
- ⬜ Aplicar la paleta de colores (sección 6.1) a todas las pantallas de Figma.

**Revisiones menores del wireframe**
7. ⬜ Gestión de evaluaciones asigna el quiz a una "Materia"; en la base se asigna a un curso (y opcionalmente a una lección).
8. ⬜ Detalle de curso: "Nivel introductorio" y la biografía del tutor no tienen campo en la base de datos.
9. ⬜ Perfil del estudiante: renombrar "Cursos terminados" como "Lecciones completadas" y "Último resultado de cada Curso" como "Último resultado de cada quiz".
10. ⬜ Perfil del tutor: la sección "Asistencias" está vacía y sin acciones para marcar asistencia.

## 13. Entregables de esta etapa

- [x] Wireframes de todas las páginas (en Figma): 13 pantallas con los cambios aplicados
- [x] Script `esquema.sql` (MySQL, 13 tablas)
- [x] Diagrama relacional con campos y relaciones (sección 8)
- [x] Listado de endpoints por rol (sección 9)
- [ ] Reparto de partes confirmado
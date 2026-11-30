# EduCitas

Sitio web de **clases virtuales** que reúne cursos, tutores y horarios en un solo lugar. Los estudiantes se inscriben en cursos, ven su horario de clases y practican con quizzes; los tutores crean sus cursos y evaluaciones; el administrador consulta los registros del sitio.

## Integrantes

- Yanina Pérez
- David Barria
- Josué Morales
- César Flores
- Cristher Valdés

## Funcionalidades por perfil

| Perfil | Qué puede hacer |
|---|---|
| **Estudiante** | Registrarse, buscar cursos por nombre o materia, inscribirse, estudiar lecciones y marcarlas como completadas, hacer quizzes con intentos ilimitados, ver su horario de clases, su progreso y el último resultado de cada quiz |
| **Tutor** | Registrarse, crear cursos con módulos, PDF y videos, definir la disponibilidad semanal y los cupos, crear y editar quizzes, ver sus sesiones y marcar la asistencia |
| **Administrador** | Consultar en tablas de solo lectura los usuarios, los tutores y los cursos registrados |

Nadie elimina registros: ningún perfil tiene la opción de borrar datos en la API.

## Curso destacado

**Prevención de riesgos naturales** (Ciencias naturales): 5 módulos, 10 lecciones y un quiz por módulo. El contenido de *AlertaNatural*, el proyecto anterior, quedó integrado como PDF y video dentro de los módulos.

## Pantallas

Los wireframes están hechos en Figma (13 pantallas):

| Público | Estudiante | Tutor | Administrador |
|---|---|---|---|
| Home, Login, Registro, Catálogo de cursos, Detalle de curso | Perfil, Lección, Quiz, Resultado del quiz | Perfil, Crear curso, Gestión de evaluaciones | Panel con 3 pestañas de solo lectura |

## Identidad visual

| Color | Código HEX | Uso |
|---|---|---|
| Verde petróleo | `#164E52` | Color principal |
| Verde azulado | `#27877D` | Botones y enlaces |
| Verde suave | `#75B9A7` | Acentos y progreso |
| Arena dorada | `#E9B872` | Destacados |
| Gris verdoso | `#F3F7F4` | Fondo |
| Blanco | `#FFFFFF` | Tarjetas y superficies |

Criterio: predominio de fondos claros, verde petróleo como identidad principal y verde azulado para las acciones interactivas.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Diseño | Figma (wireframes) |
| Estructura y estilos | HTML5 semántico, CSS externo (Flexbox y Grid, diseño responsive) |
| Lógica en el navegador | JavaScript (DOM, eventos, `fetch`, JSON) |
| Servidor | PHP (API REST con respuestas en JSON, consultas preparadas con PDO) |
| Base de datos | MySQL |
| Entorno local | XAMPP (Apache + MySQL) |
| Control de versiones | Git y GitHub |

## Base de datos

El modelo tiene **13 tablas**, avaladas por el grupo.

| Grupo | Tablas |
|---|---|
| Núcleo | `usuarios` (con el campo `rol`: estudiante, profesor o administrador) |
| Tutorías | `materias`, `tutor_materia`, `tutorias`, `asistencias` |
| Cursos | `cursos`, `lecciones`, `lecciones_completadas`, `inscripciones` |
| Evaluación | `evaluaciones`, `preguntas`, `opciones`, `intentos` |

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

Puntos clave del diseño:
- El progreso del curso **se calcula**, no se guarda: lecciones completadas sobre el total de lecciones.
- Los módulos no tienen tabla propia: cada uno es una fila de encabezado en `lecciones` (`tipo = 'modulo'`), lo que permite que el tutor edite sus títulos.
- Los quizzes tienen intentos ilimitados y el resultado se calcula sobre 100 %.
- Para ocultar o cerrar registros se usan los campos `activo`, `publicado` y `estado`.

El detalle de campos y la consulta del progreso están en [`docs/educitas_planificacion_completa.md`](docs/educitas_planificacion_completa.md).



## API

REST con respuestas en JSON. Códigos usados: 200, 201, 400, 401/403, 404 y 409. No existen endpoints `DELETE`.

| Área | Endpoints principales |
|---|---|
| Autenticación | `POST /auth/login`, `GET /auth/me`, `POST /auth/registro` |
| Administración | `GET /admin/usuarios`, `GET /admin/tutores`, `GET /admin/cursos` |
| Catálogo | `GET /cursos` (filtros `q` y `materia`), `GET /cursos/{id}`, `GET /tutores`, `GET /materias` |
| Tutorías | `GET /tutorias/mias`, `POST /tutorias`, `PUT /asistencias/{idTutoria}/{fecha}` |
| Cursos | `POST /cursos`, `PUT /cursos/{id}`, lecciones, `POST /lecciones/{id}/completar`, `POST /inscripciones`, `GET /inscripciones/mias` |
| Evaluación | `GET`, `POST` y `PUT /evaluaciones`, `POST /evaluaciones/{id}/intentos`, `GET /intentos/mios` |

## Flujo de trabajo en equipo

- Una **rama por parte** del reparto, con commits pequeños y `git pull` antes de empezar a trabajar.
- Cada parte se entrega como wireframe, tablas y endpoints.

| Parte | Qué cubre | Responsable |
|---|---|---|
| 1. Home | Home, login, registro y catálogo | Por asignar |
| 2. Administrador | Panel de solo lectura | Por asignar |
| 3. Perfiles | Perfil del estudiante y del tutor | Por asignar |
| 4. Curso online | Detalle de curso, lección, quizzes, Crear curso y Gestión de evaluaciones | Por asignar |

## Documentación

- [`docs/educitas_planificacion_completa.md`](docs/educitas_planificacion_completa.md): planificación completa (requisitos, decisiones, wireframes, contenido del curso, base de datos, API y pendientes).

## Pendientes principales

- Asignar las 4 partes a los integrantes.
- Redactar las preguntas de los quizzes (6 por quiz) con su retroalimentación.
- Ajustar la base de datos al wireframe: relacionar las tutorías con su curso, guardar el día de la semana de cada sesión y decidir dónde queda la especialidad del tutor.
-- Base de datos: Cursos en línea y prevención de riesgos naturales (MySQL 8+)
CREATE DATABASE IF NOT EXISTS plataforma_cursos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE plataforma_cursos;

CREATE TABLE usuarios (
  idUsuario  INT AUTO_INCREMENT PRIMARY KEY,
  correo     VARCHAR(120) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,              
  rol        VARCHAR(20)  NOT NULL,              -- texto
 -- CHECK (rol IN ('estudiante','profesor'))
);

CREATE TABLE administradores (
  idUsuario  INT PRIMARY KEY,
  correo     VARCHAR(100) NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  FOREIGN KEY (idUsuario) REFERENCES usuarios(idUsuario) ON DELETE CASCADE
);

CREATE TABLE estudiante (
  idUsuario     INT PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  cedula        VARCHAR(20)  NOT NULL UNIQUE,
  imagen        VARCHAR(255),                  -- string (ruta o URL de la imagen)
  FOREIGN KEY (idUsuario) REFERENCES usuarios(idUsuario) ON DELETE CASCADE
);

CREATE TABLE profesor (
  idUsuario      INT PRIMARY KEY,
  nombre         VARCHAR(100) NOT NULL,
  especialidad   VARCHAR(100),
  disponibilidad VARCHAR(255),
  imagen         VARCHAR(255),                 -- string (ruta o URL de la imagen)
  FOREIGN KEY (idUsuario) REFERENCES usuarios(idUsuario) ON DELETE CASCADE
);

CREATE TABLE curso (
  idCurso         INT AUTO_INCREMENT PRIMARY KEY,
  idProfesorMateria INT NOT NULL,
  materia           VARCHAR(120) NOT NULL,
  descripcion       TEXT,
  diaInicio         DATE NOT NULL,
  diaFinalizacion   DATE NOT NULL,
  hora              TIME NOT NULL,
  disponibilidad    BOOLEAN NOT NULL DEFAULT TRUE,
  contenidoDidactico TEXT,
  modulo            LONGBLOB,                    -- archivo PDF
  subtitulo         VARCHAR(200),
  imagen            VARCHAR(255),                -- string (ruta o URL de la imagen)
  FOREIGN KEY (idProfesorMateria) REFERENCES profesor(idUsuario),
  UNIQUE (idProfesorMateria, diaInicio, hora),   -- evita cruces de horario
  CHECK (diaFinalizacion >= diaInicio)
);

CREATE TABLE asistencias (
  idCurso INT NOT NULL,
  idUsuario INT NOT NULL,
  fecha     DATE NOT NULL,
  total     INT NOT NULL DEFAULT 0,                -- total de asistencias
  PRIMARY KEY (idCurso, idUsuario, fecha),     -- evita duplicados
  FOREIGN KEY (idCurso) REFERENCES curso(idCurso) ON DELETE CASCADE,
  FOREIGN KEY (idUsuario) REFERENCES estudiante(idUsuario) ON DELETE CASCADE
);

CREATE TABLE quizzes (
  quiz        VARCHAR(100) PRIMARY KEY,          -- string (código o identificador)
  idCurso   INT NOT NULL,
  nombre      VARCHAR(120) NOT NULL,
  descripcion TEXT,
  enunciado   TEXT NOT NULL,
  respuesta   VARCHAR(255) NOT NULL,
  puntaje     DECIMAL(5,2) NOT NULL DEFAULT 1,
  FOREIGN KEY (idCurso) REFERENCES curso(idCurso) ON DELETE CASCADE
);

CREATE TABLE preguntas (
  pregunta   VARCHAR(100) PRIMARY KEY,          -- string (código o identificador)
  idCurso  INT NOT NULL,
  enunciado  TEXT NOT NULL,
  opciones   JSON NOT NULL,                      -- ej. ["A...","B...","C..."]
  respuesta  VARCHAR(255) NOT NULL,              -- respuesta correcta
  puntaje    DECIMAL(5,2) NOT NULL DEFAULT 1,
  FOREIGN KEY (idCurso) REFERENCES curso(idCurso) ON DELETE CASCADE
);

CREATE TABLE evaluaciones (
  idEvaluacion    INT AUTO_INCREMENT PRIMARY KEY,
  idCurso       INT NOT NULL,
  idUsuario       INT NOT NULL,
  nombre          VARCHAR(120) NOT NULL,
  descripcion     TEXT,
  fecha           DATE NOT NULL,
  estadoAprobado  BOOLEAN NOT NULL DEFAULT FALSE,
  puntajeObtenido DECIMAL(5,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (idCurso) REFERENCES curso(idCurso)   ON DELETE CASCADE,
  FOREIGN KEY (idUsuario) REFERENCES estudiante(idUsuario) ON DELETE CASCADE
);

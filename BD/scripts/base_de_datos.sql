-- Base de datos: Cursos en línea y prevención de riesgos naturales (SQL Server 2022)
IF DB_ID('plataforma_cursos') IS NULL
    CREATE DATABASE plataforma_cursos;
GO

USE plataforma_cursos;
GO

IF OBJECT_ID('dbo.usuarios', 'U') IS NULL
CREATE TABLE dbo.usuarios (
  idUsuario  INT IDENTITY(1,1) PRIMARY KEY,
  correo     NVARCHAR(120) NOT NULL UNIQUE,
  contrasena NVARCHAR(255) NOT NULL,
  rol        NVARCHAR(20)  NOT NULL,
 --  CONSTRAINT CK_usuarios_rol CHECK (rol IN ('estudiante','profesor'))
);
GO

IF OBJECT_ID('dbo.administradores', 'U') IS NULL
CREATE TABLE dbo.administradores (
  idUsuario  INT PRIMARY KEY,
  correo     NVARCHAR(100) NOT NULL,
  contrasena NVARCHAR(255) NOT NULL,
  FOREIGN KEY (idUsuario) REFERENCES dbo.usuarios(idUsuario) ON DELETE CASCADE
);
GO

IF OBJECT_ID('dbo.estudiante', 'U') IS NULL
CREATE TABLE dbo.estudiante (
  idUsuario INT PRIMARY KEY,
  nombre    NVARCHAR(100) NOT NULL,
  cedula    NVARCHAR(20)  NOT NULL UNIQUE,
  imagen    NVARCHAR(255),
  FOREIGN KEY (idUsuario) REFERENCES dbo.usuarios(idUsuario) ON DELETE CASCADE
);
GO

IF OBJECT_ID('dbo.profesor', 'U') IS NULL
CREATE TABLE dbo.profesor (
  idUsuario      INT PRIMARY KEY,
  nombre         NVARCHAR(100) NOT NULL,
  especialidad   NVARCHAR(100),
  disponibilidad INT,
  imagen         NVARCHAR(255),
  FOREIGN KEY (idUsuario) REFERENCES dbo.usuarios(idUsuario) ON DELETE CASCADE
);
GO

IF OBJECT_ID('dbo.curso', 'U') IS NULL
CREATE TABLE dbo.curso (
  idCurso            INT IDENTITY(1,1) PRIMARY KEY,
  idProfesorMateria  INT NOT NULL,
  materia            NVARCHAR(120) NOT NULL,
  descripcion        NVARCHAR(MAX),
  diaInicio          DATE NOT NULL,
  diaFinalizacion    DATE NOT NULL,
  disponibilidad     INT NOT NULL DEFAULT 0,
  contenidoDidactico NVARCHAR(MAX),
  modulo             VARBINARY(MAX),            -- archivo PDF
  subtitulo          NVARCHAR(200),
  imagen             NVARCHAR(255),
  FOREIGN KEY (idProfesorMateria) REFERENCES dbo.profesor(idUsuario),
  CONSTRAINT CK_curso_fechas CHECK (diaFinalizacion >= diaInicio)
);
GO

IF OBJECT_ID('dbo.progreso', 'U') IS NULL
CREATE TABLE dbo.progreso (
    idUsuario INT NOT NULL,
    idCurso INT NOT NULL,
    leccion INT NOT NULL DEFAULT 1,
    fechaActualizacion DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT PK_progreso PRIMARY KEY (idUsuario, idCurso),
    CONSTRAINT FK_progreso_estudiante FOREIGN KEY (idUsuario) REFERENCES dbo.estudiante(idUsuario),
    CONSTRAINT FK_progreso_curso FOREIGN KEY (idCurso) REFERENCES dbo.curso(idCurso)
);
GO

IF OBJECT_ID('dbo.quizzes', 'U') IS NULL
CREATE TABLE dbo.quizzes (
  quiz        NVARCHAR(100) PRIMARY KEY,
  idCurso     INT NOT NULL,
  nombre      NVARCHAR(120) NOT NULL,
  descripcion NVARCHAR(MAX),
  enunciado   NVARCHAR(MAX) NOT NULL,
  respuesta   NVARCHAR(255) NOT NULL,
  puntaje     DECIMAL(5,2) NOT NULL DEFAULT 1,
  FOREIGN KEY (idCurso) REFERENCES dbo.curso(idCurso) ON DELETE CASCADE
);
GO

IF OBJECT_ID('dbo.preguntas', 'U') IS NULL
CREATE TABLE dbo.preguntas (
  pregunta  NVARCHAR(100) PRIMARY KEY,
  idCurso   INT NOT NULL,
  enunciado NVARCHAR(MAX) NOT NULL,
  opciones  NVARCHAR(MAX) NOT NULL,             -- JSON, ej. ["A...","B...","C..."]
  respuesta NVARCHAR(255) NOT NULL,
  puntaje   DECIMAL(5,2) NOT NULL DEFAULT 1,
  FOREIGN KEY (idCurso) REFERENCES dbo.curso(idCurso) ON DELETE CASCADE,
  CONSTRAINT CK_preguntas_opciones CHECK (ISJSON(opciones) = 1)
);
GO

IF OBJECT_ID('dbo.evaluaciones', 'U') IS NULL
CREATE TABLE dbo.evaluaciones (
  idEvaluacion    INT IDENTITY(1,1) PRIMARY KEY,
  idCurso         INT NOT NULL,
  idUsuario       INT NOT NULL,
  nombre          NVARCHAR(120) NOT NULL,
  descripcion     NVARCHAR(MAX),
  fecha           DATE NOT NULL,
  estadoAprobado  BIT NOT NULL DEFAULT 0,
  puntajeObtenido DECIMAL(5,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (idCurso)   REFERENCES dbo.curso(idCurso)        ON DELETE CASCADE,
  FOREIGN KEY (idUsuario) REFERENCES dbo.estudiante(idUsuario) ON DELETE CASCADE
);
GO
-- =====================================================================
-- Datos de prueba: plataforma_cursos (SQL Server 2022)
-- Ejecutar DESPUÉS de base_de_datos.sql. Repetible: cada tabla solo se
-- llena si está vacía.
-- Guardar en UTF-8. Contraseñas en texto simple (sin validación por ahora).
-- =====================================================================
USE plataforma_cursos;
GO

-- ---------------------------------------------------------------------
-- usuarios: 1-5 estudiantes, 6-10 profesores (tutores), 11-15 administradores
-- ---------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.usuarios)
BEGIN
  SET IDENTITY_INSERT dbo.usuarios ON;
  INSERT INTO dbo.usuarios (idUsuario, correo, contrasena, rol) VALUES
    (1,  N'lucas.perez@gmail.com',       N'lucas2026',    N'estudiante'),
    (2,  N'maria.gomez@gmail.com',       N'maria2026',    N'estudiante'),
    (3,  N'carlos.rodriguez@gmail.com',  N'carlos2026',   N'estudiante'),
    (4,  N'ana.martinez@gmail.com',      N'ana2026',      N'estudiante'),
    (5,  N'diego.herrera@gmail.com',     N'diego2026',    N'estudiante'),
    (6,  N'laura.castillo@gmail.com',    N'profe123laura',N'profesor'),
    (7,  N'jorge.mendoza@gmail.com',     N'profe123jorge',N'profesor'),
    (8,  N'elena.rivas@gmail.com',       N'profe123elena',N'profesor'),
    (9,  N'ricardo.sanchez@gmail.com',   N'profe123ric',  N'profesor'),
    (10, N'patricia.vargas@gmail.com',   N'profe123pat',  N'profesor'),
    (11, N'admin.sofia@gmail.com',       N'admin1sofia',  N'administrador'),
    (12, N'admin.mateo@gmail.com',       N'admin2mateo',  N'administrador'),
    (13, N'admin.valeria@gmail.com',     N'admin3valeria',N'administrador'),
    (14, N'admin.andres@gmail.com',      N'admin4andres', N'administrador'),
    (15, N'admin.camila@gmail.com',      N'admin5camila', N'administrador');
  SET IDENTITY_INSERT dbo.usuarios OFF;
END
GO

-- ---------------------------------------------------------------------
-- administradores (5)
-- ---------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.administradores)
INSERT INTO dbo.administradores (idUsuario, correo, contrasena) VALUES
  (11, N'admin.sofia@gmail.com',   N'admin1sofia'),
  (12, N'admin.mateo@gmail.com',   N'admin2mateo'),
  (13, N'admin.valeria@gmail.com', N'admin3valeria'),
  (14, N'admin.andres@gmail.com',  N'admin4andres'),
  (15, N'admin.camila@gmail.com',  N'admin5camila');
GO

-- ---------------------------------------------------------------------
-- estudiante (5)
-- ---------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.estudiante)
INSERT INTO dbo.estudiante (idUsuario, nombre, cedula, imagen) VALUES
  (1, N'Lucas Pérez',       N'8-123-4567', N'https://drive.google.com/file/d/1IfwftAyUQjNC-wiQBCdV6yGd9RtpLvzy/view?usp=sharing'),
  (2, N'María Gómez',       N'8-234-5678', N'https://drive.google.com/file/d/1IfwftAyUQjNC-wiQBCdV6yGd9RtpLvzy/view?usp=sharing'),
  (3, N'Carlos Rodríguez',  N'4-345-6789', N'https://drive.google.com/file/d/1IfwftAyUQjNC-wiQBCdV6yGd9RtpLvzy/view?usp=sharing'),
  (4, N'Ana Martínez',      N'9-456-7890', N'https://drive.google.com/file/d/1IfwftAyUQjNC-wiQBCdV6yGd9RtpLvzy/view?usp=sharing'),
  (5, N'Diego Herrera',     N'2-567-8901', N'https://drive.google.com/file/d/1IfwftAyUQjNC-wiQBCdV6yGd9RtpLvzy/view?usp=sharing');
GO

-- ---------------------------------------------------------------------
-- profesor (5): 2 Matemática, 1 Historia, 2 Prevención de riesgos naturales
-- ---------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.profesor)
INSERT INTO dbo.profesor (idUsuario, nombre, especialidad, disponibilidad, imagen) VALUES
  (6,  N'Laura Castillo',  N'Matemática',                   20, N'https://drive.google.com/file/d/1yTqK6zezedAnzMgxDqAJ5ao-J5RwP_LF/view?usp=sharing'),
  (7,  N'Jorge Mendoza',   N'Matemática',                   20, N'https://drive.google.com/file/d/1yTqK6zezedAnzMgxDqAJ5ao-J5RwP_LF/view?usp=sharing'),
  (8,  N'Elena Rivas',     N'Historia',                     20, N'https://drive.google.com/file/d/1yTqK6zezedAnzMgxDqAJ5ao-J5RwP_LF/view?usp=sharing'),
  (9,  N'Ricardo Sánchez', N'Prevención de riesgos naturales', 20, N'https://drive.google.com/file/d/1yTqK6zezedAnzMgxDqAJ5ao-J5RwP_LF/view?usp=sharing'),
  (10, N'Patricia Vargas', N'Prevención de riesgos naturales', 20, N'https://drive.google.com/file/d/1yTqK6zezedAnzMgxDqAJ5ao-J5RwP_LF/view?usp=sharing');
GO

-- ---------------------------------------------------------------------
-- curso (10): modulo (PDF) queda en NULL, se sube después desde la API
-- ---------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.curso)
BEGIN
  SET IDENTITY_INSERT dbo.curso ON;
  INSERT INTO dbo.curso
    (idCurso, idProfesorMateria, materia, descripcion, diaInicio, diaFinalizacion,
     disponibilidad, contenidoDidactico, modulo, subtitulo, imagen)
  VALUES
  (1, 6, N'Matemática',
   N'Curso introductorio al cálculo diferencial e integral. Se estudia el concepto de límite y cómo a partir de él se definen la derivada y la integral.' + NCHAR(10) + NCHAR(10) +
   N'Se resuelven problemas de variación, optimización y cálculo de áreas, con ejercicios guiados paso a paso.',
   '2026-01-12', '2026-03-13', 20,
   N'## 1. Límites
1. Concepto de límite
2. Propiedades y cálculo de límites
## 2. Derivadas
3. Definición de derivada
4. Reglas de derivación
5. Problemas de variación y optimización
## 3. Integrales
6. La integral definida
7. Cálculo de áreas',
   NULL, N'Integrales y derivadas',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing'),

  (2, 6, N'Matemática',
   N'Introducción al álgebra lineal: vectores, matrices y sistemas de ecuaciones. Se trabaja con operaciones básicas y sus propiedades.' + NCHAR(10) + NCHAR(10) +
   N'El curso incluye el cálculo de determinantes y la resolución de sistemas mediante eliminación gaussiana.',
   '2026-03-16', '2026-05-15', 20,
   N'## 1. Vectores y matrices
1. Vectores y operaciones básicas
2. Matrices y sus propiedades
## 2. Determinantes
3. Cálculo de determinantes
## 3. Sistemas de ecuaciones
4. Sistemas de ecuaciones lineales
5. Eliminación gaussiana',
   NULL, N'Matrices y sistemas de ecuaciones',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing'),

  (3, 7, N'Matemática',
   N'Estudio de las figuras geométricas, sus áreas, volúmenes y propiedades. Se repasan los teoremas fundamentales de la geometría plana.' + NCHAR(10) + NCHAR(10) +
   N'Se introduce la trigonometría: razones trigonométricas, círculo unitario y resolución de triángulos.',
   '2026-02-02', '2026-04-03', 20,
   N'## 1. Figuras geométricas
1. Propiedades de las figuras planas
2. Áreas y volúmenes
3. Teoremas fundamentales
## 2. Trigonometría
4. Razones trigonométricas
5. El círculo unitario
6. Resolución de triángulos',
   NULL, N'Geometría y trigonometría',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing'),

  (4, 7, N'Matemática',
   N'Fundamentos de probabilidad: espacios muestrales, eventos y reglas de conteo. Se analizan situaciones de azar con ejemplos cotidianos.' + NCHAR(10) + NCHAR(10) +
   N'También se trabaja la estadística descriptiva: medidas de tendencia central, dispersión y representación de datos.',
   '2026-04-06', '2026-06-05', 20,
   N'## 1. Probabilidad
1. Espacios muestrales y eventos
2. Reglas de conteo
3. Situaciones de azar
## 2. Estadística descriptiva
4. Medidas de tendencia central
5. Medidas de dispersión
6. Representación de datos',
   NULL, N'Probabilidad y estadística',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing'),

  (5, 8, N'Historia',
   N'Recorrido por los principales acontecimientos de la historia de Panamá, desde los pueblos originarios hasta la época republicana.' + NCHAR(10) + NCHAR(10) +
   N'Se pone especial énfasis en la construcción del Canal y su impacto económico, político y social en el país.',
   '2026-01-19', '2026-03-20', 20,
   N'## 1. Los pueblos originarios
1. Panamá antes de la llegada de los españoles
2. Sociedades y cacicazgos
## 2. La época colonial
3. La conquista y la ruta de tránsito
4. Panamá en el imperio español
## 3. El Canal y la república
5. La separación de 1903
6. La construcción del Canal
7. Impacto económico, político y social',
   NULL, N'Historia de Panamá y el Canal',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing'),

  (6, 8, N'Historia',
   N'Estudio de las primeras grandes civilizaciones: Mesopotamia, Egipto, Grecia y Roma. Se analizan su organización social y política.' + NCHAR(10) + NCHAR(10) +
   N'Se revisan sus aportes culturales, científicos y artísticos, y su influencia en el mundo moderno.',
   '2026-03-23', '2026-05-22', 20,
   N'## 1. Mesopotamia y Egipto
1. Mesopotamia: las primeras ciudades
2. El Egipto de los faraones
## 2. Grecia y Roma
3. Grecia y su organización política
4. Roma: de república a imperio
## 3. Legado cultural
5. Aportes científicos y artísticos
6. Influencia en el mundo moderno',
   NULL, N'Civilizaciones antiguas',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing'),

  (7, 9, N'Prevención de riesgos naturales',
   N'Curso sobre el origen y las consecuencias de los sismos. Se explican las zonas de mayor riesgo y cómo identificar vulnerabilidades en el hogar.' + NCHAR(10) + NCHAR(10) +
   N'Se enseña a elaborar planes familiares de evacuación, rutas seguras y kits de emergencia.',
   '2026-02-09', '2026-04-10', 20,
   N'## 1. Entender los sismos
1. Origen de los sismos
2. Consecuencias y zonas de mayor riesgo
## 2. Preparación
3. Vulnerabilidades en el hogar
4. Plan familiar de evacuación
5. Rutas seguras y kit de emergencia',
   NULL, N'Sismos y planes de evacuación',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing'),

  (8, 9, N'Prevención de riesgos naturales',
   N'Análisis de las causas de las inundaciones y los deslizamientos de tierra, y de los factores que aumentan el riesgo en comunidades.' + NCHAR(10) + NCHAR(10) +
   N'Se presentan medidas de prevención, sistemas de alerta temprana y acciones a seguir durante y después del evento.',
   '2026-04-13', '2026-06-12', 20,
   N'## 1. Causas y factores de riesgo
1. Causas de las inundaciones
2. Deslizamientos de tierra
3. Factores de riesgo en comunidades
## 2. Prevención y respuesta
4. Medidas de prevención
5. Sistemas de alerta temprana
6. Qué hacer durante y después del evento',
   NULL, N'Inundaciones y deslizamientos',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing'),

  (9, 10, N'Prevención de riesgos naturales',
   N'Estudio de cómo se originan y propagan los incendios forestales, y del papel de la actividad humana y del clima en su aparición.' + NCHAR(10) + NCHAR(10) +
   N'Se aprenden prácticas seguras en áreas naturales, control de quemas y protocolos de reporte y evacuación.',
   '2026-03-02', '2026-05-01', 20,
   N'## 1. Origen y propagación
1. Cómo se originan los incendios forestales
2. Actividad humana y clima
## 2. Prevención y control
3. Prácticas seguras en áreas naturales
4. Control de quemas
5. Protocolos de reporte y evacuación',
   NULL, N'Incendios forestales y prevención',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing'),

  (10, 10, N'Prevención de riesgos naturales',
   N'Formación básica para actuar ante emergencias: evaluación de la escena, llamada de ayuda y atención inicial a heridos.' + NCHAR(10) + NCHAR(10) +
   N'Se practican técnicas de primeros auxilios como control de hemorragias, inmovilización y reanimación básica.',
   '2026-05-04', '2026-07-03', 20,
   N'## 1. Actuar ante una emergencia
1. Evaluación de la escena
2. Llamada de ayuda
3. Atención inicial a heridos
## 2. Técnicas básicas
4. Control de hemorragias
5. Inmovilización
6. Reanimación básica',
   NULL, N'Primeros auxilios y respuesta a emergencias',
   N'https://drive.google.com/file/d/11yKWv0r9-6vV8VcPkfNLWnXuSlzdjGeu/view?usp=sharing');
  SET IDENTITY_INSERT dbo.curso OFF;
END
GO
-- ---------------------------------------------------------------------
-- preguntas (10): tipo parcial, 1 por curso, 10 puntos cada una
-- ---------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.preguntas)
INSERT INTO dbo.preguntas (pregunta, idCurso, enunciado, opciones, respuesta, puntaje) VALUES
  (N'P01', 1,  N'¿Cuál es la derivada de f(x) = 3x²?',
   N'["6x","3x","6x²","x³"]', N'6x', 10.00),
  (N'P02', 2,  N'¿Cuál es el determinante de la matriz [[1,2],[3,4]]?',
   N'["-2","2","10","-10"]', N'-2', 10.00),
  (N'P03', 3,  N'¿Cuánto vale sen(90°)?',
   N'["0","1/2","1","-1"]', N'1', 10.00),
  (N'P04', 4,  N'Al lanzar una moneda justa, ¿cuál es la probabilidad de obtener cara?',
   N'["1/4","1/2","1","2"]', N'1/2', 10.00),
  (N'P05', 5,  N'¿En qué año se inauguró el Canal de Panamá?',
   N'["1881","1903","1914","1999"]', N'1914', 10.00),
  (N'P06', 6,  N'¿Qué civilización antigua construyó las pirámides de Giza?',
   N'["Romana","Egipcia","Maya","Griega"]', N'Egipcia', 10.00),
  (N'P07', 7,  N'Durante un sismo dentro de un edificio, ¿qué acción es la más recomendable?',
   N'["Usar el ascensor","Protegerse bajo una mesa resistente","Correr hacia el balcón","Asomarse a la ventana"]',
   N'Protegerse bajo una mesa resistente', 10.00),
  (N'P08', 8,  N'Ante una alerta de inundación repentina, ¿qué se debe hacer?',
   N'["Cruzar el río a pie","Dirigirse a una zona alta","Refugiarse en un sótano","Estacionar el auto junto al río"]',
   N'Dirigirse a una zona alta', 10.00),
  (N'P09', 9,  N'¿Cuál es una causa frecuente de incendios forestales provocados por humanos?',
   N'["Fogatas mal apagadas","Lluvias intensas","Neblina","Mareas altas"]',
   N'Fogatas mal apagadas', 10.00),
  (N'P10', 10, N'Ante una hemorragia, ¿qué se debe hacer primero?',
   N'["Aplicar presión directa sobre la herida","Lavar con alcohol","Esperar a que se detenga sola","Dar agua a la persona"]',
   N'Aplicar presión directa sobre la herida', 10.00);
GO

-- ---------------------------------------------------------------------
-- quizzes (5): preguntas de aprendizaje. La tabla no tiene columna
-- "opciones", por eso van dentro del enunciado.
-- ---------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.quizzes)
INSERT INTO dbo.quizzes (quiz, idCurso, nombre, descripcion, enunciado, respuesta, puntaje) VALUES
  (N'Q01', 1, N'Quiz 1: Derivadas',
   N'Práctica de aprendizaje sobre derivadas básicas.',
   N'¿Cuál es la derivada de 2x?  a) 2   b) x   c) 2x   d) x²', N'2', 2.00),
  (N'Q02', 3, N'Quiz 2: Trigonometría',
   N'Práctica de aprendizaje sobre razones trigonométricas.',
   N'¿Cuánto vale cos(0°)?  a) 0   b) 1   c) -1   d) 1/2', N'1', 2.00),
  (N'Q03', 5, N'Quiz 3: El Canal de Panamá',
   N'Práctica de aprendizaje sobre la historia del Canal.',
   N'¿En qué año asumió Panamá el control total del Canal?  a) 1903   b) 1977   c) 1999   d) 2016', N'1999', 2.00),
  (N'Q04', 7, N'Quiz 4: Kit de emergencia',
   N'Práctica de aprendizaje sobre preparación ante sismos.',
   N'¿Qué debe contener un kit de emergencia?  a) Agua, linterna y botiquín   b) Solo ropa   c) Videojuegos   d) Muebles',
   N'Agua, linterna y botiquín', 2.00),
  (N'Q05', 9, N'Quiz 5: Fogatas seguras',
   N'Práctica de aprendizaje sobre prevención de incendios forestales.',
   N'¿Qué se debe hacer antes de abandonar una fogata?  a) Dejarla encendida   b) Apagarla con agua y verificar   c) Cubrirla con hojas secas   d) Taparla con papel',
   N'Apagarla con agua y verificar', 2.00);
GO

-- ---------------------------------------------------------------------
-- evaluaciones (15): fecha dentro del rango del curso; puntaje <= 10
-- (puntaje de la pregunta). Aprobado = puntaje >= 6.
-- ---------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.evaluaciones)
BEGIN
  SET IDENTITY_INSERT dbo.evaluaciones ON;
  INSERT INTO dbo.evaluaciones
    (idEvaluacion, idCurso, idUsuario, nombre, descripcion, fecha, estadoAprobado, puntajeObtenido)
  VALUES
  (1,  1,  1, N'Matemática', N'Excelente dominio de las derivadas.',                    '2026-03-10', 1, 9.00),
  (2,  1,  2, N'Matemática', N'Debe reforzar la regla de la cadena.',                   '2026-03-11', 0, 5.50),
  (3,  2,  3, N'Matemática', N'Buen manejo de matrices y determinantes.',               '2026-05-12', 1, 8.00),
  (4,  3,  4, N'Matemática', N'Resolvió bien los problemas de triángulos.',             '2026-04-01', 1, 7.50),
  (5,  3,  5, N'Matemática', N'Repasar las razones trigonométricas.',                   '2026-04-02', 0, 4.00),
  (6,  4,  1, N'Matemática', N'Resultado sobresaliente en probabilidad.',               '2026-06-03', 1, 10.00),
  (7,  5,  2, N'Historia',   N'Aprobó con lo mínimo, puede mejorar las fechas clave.',  '2026-03-18', 1, 6.00),
  (8,  5,  3, N'Historia',   N'Necesita estudiar más la etapa republicana.',            '2026-03-19', 0, 3.50),
  (9,  6,  4, N'Historia',   N'Muy buen análisis de las civilizaciones.',               '2026-05-20', 1, 8.50),
  (10, 7,  5, N'Prevención de riesgos naturales', N'Conoce muy bien los protocolos de evacuación.', '2026-04-08', 1, 9.50),
  (11, 7,  1, N'Prevención de riesgos naturales', N'Buen desempeño general.',            '2026-04-09', 1, 6.50),
  (12, 8,  2, N'Prevención de riesgos naturales', N'Debe repasar las medidas ante inundaciones.', '2026-06-10', 0, 5.00),
  (13, 9,  3, N'Prevención de riesgos naturales', N'Comprende bien las prácticas seguras.',       '2026-04-29', 1, 7.00),
  (14, 9,  4, N'Prevención de riesgos naturales', N'Excelente participación y resultados.',       '2026-04-30', 1, 9.00),
  (15, 10, 5, N'Prevención de riesgos naturales', N'Aplicó correctamente las técnicas de primeros auxilios.', '2026-07-01', 1, 8.00);
  SET IDENTITY_INSERT dbo.evaluaciones OFF;
END
GO

-- ---------------------------------------------------------------------
-- asistencias (10): fecha dentro del rango del curso
-- ---------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.asistencias)
INSERT INTO dbo.asistencias (idCurso, idUsuario, fecha, total) VALUES
  (1, 1, '2026-03-09', 9),
  (1, 2, '2026-03-09', 6),
  (2, 3, '2026-05-11', 8),
  (3, 4, '2026-03-30', 7),
  (3, 5, '2026-03-30', 4),
  (5, 2, '2026-03-16', 7),
  (5, 3, '2026-03-16', 3),
  (7, 5, '2026-04-06', 9),
  (8, 2, '2026-06-08', 5),
  (9, 3, '2026-04-27', 8);
GO

using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/perfil")]
public class PerfilController : ControllerBase
{
    private readonly AppDbContext _db;
    public PerfilController(AppDbContext db) => _db = db;

    // ---------------------------------------------------------------
    // GET /api/perfil/estudiante/{id}
    // ---------------------------------------------------------------
   [HttpGet("estudiante/{id:int}")]
public async Task<IActionResult> Estudiante(int id)
{
    var est = await _db.Estudiantes.AsNoTracking()
        .FirstOrDefaultAsync(e => e.IdUsuario == id);
    if (est is null) return NotFound(new { error = "Estudiante no encontrado" });

    var correo = await _db.Usuarios.AsNoTracking()
        .Where(u => u.IdUsuario == id)
        .Select(u => u.Correo)
        .FirstOrDefaultAsync();

    // Módulos en los que el estudiante tiene evaluaciones
    var cursos = await _db.Database.SqlQuery<CursoEstudiante>($@"
        SELECT c.idCurso AS IdCurso, c.materia AS Materia, c.subtitulo AS Subtitulo,
               c.contenidoDidactico AS ContenidoDidactico, c.imagen AS Imagen,
               p.nombre AS Tutor, c.diaInicio AS DiaInicio, c.diaFinalizacion AS DiaFinalizacion,
               x.Evaluaciones AS Evaluaciones, x.Aprobado AS Aprobado,
               u.puntajeObtenido AS UltimoPuntaje,
               (SELECT ISNULL(SUM(pr.puntaje), 0) FROM dbo.preguntas pr
                WHERE pr.idCurso = c.idCurso) AS PuntajeMaximo
        FROM dbo.curso c
        JOIN dbo.profesor p ON p.idUsuario = c.idProfesorMateria
        JOIN (SELECT idCurso, COUNT(*) AS Evaluaciones,
                     MAX(CAST(estadoAprobado AS int)) AS Aprobado
              FROM dbo.evaluaciones
              WHERE idUsuario = {id}
              GROUP BY idCurso) x ON x.idCurso = c.idCurso
        OUTER APPLY (SELECT TOP 1 e.puntajeObtenido
                     FROM dbo.evaluaciones e
                     WHERE e.idCurso = c.idCurso AND e.idUsuario = {id}
                     ORDER BY e.fecha DESC, e.idEvaluacion DESC) u
        ORDER BY c.idCurso").ToListAsync();

    // Todos los módulos de las materias que el estudiante ya empezó
    var modulos = await _db.Database.SqlQuery<ModuloCurso>($@"
        SELECT c.idCurso AS IdCurso, c.materia AS Materia, c.subtitulo AS Subtitulo,
               c.diaInicio AS DiaInicio, c.diaFinalizacion AS DiaFinalizacion,
               c.imagen AS Imagen, p.nombre AS Tutor
        FROM dbo.curso c
        JOIN dbo.profesor p ON p.idUsuario = c.idProfesorMateria
        WHERE c.materia IN (
            SELECT c2.materia
            FROM dbo.curso c2
            JOIN dbo.evaluaciones e ON e.idCurso = c2.idCurso
            WHERE e.idUsuario = {id})
        ORDER BY c.materia, c.diaInicio").ToListAsync();

    return Ok(new
    {
        est.IdUsuario,
        est.Nombre,
        est.Imagen, 
        correo,
        cursos = cursos.Select(c => new
        {
            c.IdCurso,
            c.Materia,
            c.Subtitulo,
            c.ContenidoDidactico,
            c.Imagen,
            c.Tutor,
            c.DiaInicio,
            c.DiaFinalizacion,
            c.Evaluaciones,
            aprobado = c.Aprobado == 1,
            c.UltimoPuntaje,
            c.PuntajeMaximo
        }),
        modulos
    });
}   
    // ---------------------------------------------------------------
    // GET /api/perfil/profesor/{id}
    // ---------------------------------------------------------------
    [HttpGet("profesor/{id:int}")]
    public async Task<IActionResult> Profesor(int id)
    {
        var prof = await _db.Profesores.AsNoTracking()
            .FirstOrDefaultAsync(p => p.IdUsuario == id);
        if (prof is null) return NotFound(new { error = "Profesor no encontrado" });

        var correo = await _db.Usuarios.AsNoTracking()
            .Where(u => u.IdUsuario == id)
            .Select(u => u.Correo)
            .FirstOrDefaultAsync();

        var cursos = await _db.Cursos.AsNoTracking()
            .Where(c => c.IdProfesorMateria == id)
            .OrderBy(c => c.IdCurso)
            .Select(c => new { c.IdCurso, c.Materia, c.Subtitulo, c.DiaInicio, c.DiaFinalizacion })
            .ToListAsync();

        // Estudiantes por curso = estudiantes distintos con al menos una evaluación
        var conteos = await _db.Database.SqlQuery<ConteoCurso>($@"
            SELECT c.idCurso AS IdCurso, COUNT(DISTINCT e.idUsuario) AS Total
            FROM dbo.curso c
            JOIN dbo.evaluaciones e ON e.idCurso = c.idCurso
            WHERE c.idProfesorMateria = {id}
            GROUP BY c.idCurso").ToListAsync();

        return Ok(new
        {
            prof.IdUsuario,
            prof.Nombre,
            correo,
            prof.Especialidad,
            cursos = cursos.Select(c => new
            {
                c.IdCurso,
                c.Materia,
                c.Subtitulo,
                c.DiaInicio,
                c.DiaFinalizacion,
                estudiantes = conteos.FirstOrDefault(x => x.IdCurso == c.IdCurso)?.Total ?? 0
            })
        });
    }
}
public class CursoEstudiante
{
    public int IdCurso { get; set; }
    public string Materia { get; set; } = "";
    public string? Subtitulo { get; set; }
    public string? ContenidoDidactico { get; set; }
    public string? Imagen { get; set; }
    public string Tutor { get; set; } = "";
    public DateTime DiaInicio { get; set; }
    public DateTime DiaFinalizacion { get; set; }
    public int Evaluaciones { get; set; }
    public int Aprobado { get; set; }
    public decimal? UltimoPuntaje { get; set; }
    public decimal PuntajeMaximo { get; set; }
}
public class ModuloCurso
{
    public int IdCurso { get; set; }
    public string Materia { get; set; } = "";
    public string? Subtitulo { get; set; }
    public DateTime DiaInicio { get; set; }
    public DateTime DiaFinalizacion { get; set; }
    public string? Imagen { get; set; }
    public string Tutor { get; set; } = "";
}
public class ConteoCurso
{
    public int IdCurso { get; set; }
    public int Total { get; set; }
}
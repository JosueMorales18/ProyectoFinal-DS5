using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/admin")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _db;
    public AdminController(AppDbContext db) => _db = db;

    // GET /api/admin/resumen
    // Solo lectura: estudiantes, tutores y cursos para el panel de administración.
    // No devuelve contraseñas.
    [HttpGet("resumen")]
    public async Task<IActionResult> Resumen()
    {
        var estudiantes = await (
            from e in _db.Estudiantes.AsNoTracking()
            join u in _db.Usuarios.AsNoTracking() on e.IdUsuario equals u.IdUsuario
            orderby e.Nombre
            select new { id = e.IdUsuario, nombre = e.Nombre, correo = u.Correo, cedula = e.Cedula }
        ).ToListAsync();

        var cursosBase = await (
            from c in _db.Cursos.AsNoTracking()
            join p in _db.Profesores.AsNoTracking() on c.IdProfesorMateria equals p.IdUsuario
            orderby c.IdCurso
            select new
            {
                id = c.IdCurso,
                subtitulo = c.Subtitulo,
                materia = c.Materia,
                idProfesor = p.IdUsuario,
                tutor = p.Nombre
            }
        ).ToListAsync();

        var profesores = await (
            from p in _db.Profesores.AsNoTracking()
            join u in _db.Usuarios.AsNoTracking() on p.IdUsuario equals u.IdUsuario
            orderby p.Nombre
            select new { id = p.IdUsuario, nombre = p.Nombre, correo = u.Correo, especialidad = p.Especialidad }
        ).ToListAsync();

        // Materias de cada tutor = materias de los cursos que dicta
        // (si todavía no dicta ninguno, se usa su especialidad)
        var tutores = profesores.Select(p =>
        {
            var materias = cursosBase
                .Where(c => c.idProfesor == p.id)
                .Select(c => c.materia)
                .Distinct()
                .OrderBy(m => m)
                .ToList();

            if (materias.Count == 0 && !string.IsNullOrWhiteSpace(p.especialidad))
                materias.Add(p.especialidad);

            return new { p.id, p.nombre, p.correo, materias };
        });

        var cursos = cursosBase.Select(c => new
        {
            c.id,
            titulo = string.IsNullOrWhiteSpace(c.subtitulo) ? c.materia : c.subtitulo,
            c.tutor,
            c.materia
        });

        return Ok(new { estudiantes, tutores, cursos });
    }
}

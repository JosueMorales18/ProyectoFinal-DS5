using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class CursosController : ControllerBase
{
    private readonly AppDbContext _db;
    public CursosController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        var cursos = await (
            from c in _db.Cursos
            join p in _db.Profesores on c.IdProfesorMateria equals p.IdUsuario
            orderby c.Materia
            select new
            {
                id = c.IdCurso,
                titulo = c.Materia,
                subtitulo = c.Subtitulo,
                imagen = c.Imagen,
                disponibilidad = c.Disponibilidad,
                tutor = p.Nombre,
                categoria = p.Especialidad
            }).ToListAsync();

        return Ok(cursos);
    }
[HttpGet("{id:int}")]
public async Task<IActionResult> Detalle(int id)
{
    var curso = await (
        from c in _db.Cursos
        join p in _db.Profesores on c.IdProfesorMateria equals p.IdUsuario
        where c.IdCurso == id
        select new
        {
            
            id = c.IdCurso,
            titulo = c.Materia,
            subtitulo = c.Subtitulo,
            descripcion = c.Descripcion,
            imagen = c.Imagen,
            disponibilidad = c.Disponibilidad,
            contenido = c.ContenidoDidactico,
            tienePdf = c.Modulo != null,
            tutor = p.Nombre,
            categoria = p.Especialidad
        }).FirstOrDefaultAsync();

    if (curso == null)
        return NotFound(new { mensaje = "Curso no encontrado" });

    var preguntas = _db.Preguntas.Where(p => p.IdCurso == id);
        var totalPreguntas = await preguntas.CountAsync();
    var puntajeTotal = totalPreguntas == 0 ? 0 : await preguntas.SumAsync(p => p.Puntaje);

return Ok(new { curso, totalPreguntas, puntajeTotal });
}
[HttpGet("{id:int}/modulo")]
public async Task<IActionResult> Modulo(int id, [FromQuery] bool descargar = false)
{
    var bytes = await _db.Cursos
        .Where(c => c.IdCurso == id)
        .Select(c => c.Modulo)
        .FirstOrDefaultAsync();

    if (bytes == null || bytes.Length == 0) return NotFound();

    return descargar
        ? File(bytes, "application/pdf", $"curso-{id}.pdf")
        : File(bytes, "application/pdf");
}
}
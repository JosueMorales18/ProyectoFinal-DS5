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
            tutor = p.Nombre,
            categoria = p.Especialidad
        }).FirstOrDefaultAsync();

    return curso == null
        ? NotFound(new { mensaje = "Curso no encontrado" })
        : Ok(curso);
}
}
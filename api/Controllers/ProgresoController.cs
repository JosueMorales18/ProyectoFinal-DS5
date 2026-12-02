using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class ProgresoController : ControllerBase
{
    private readonly AppDbContext _db;
    public ProgresoController(AppDbContext db) => _db = db;

    // Última lección completada (0 si aún no empezó)
    [HttpGet("{idUsuario:int}/{idCurso:int}")]
    public async Task<IActionResult> Obtener(int idUsuario, int idCurso)
    {
        var leccion = await _db.Progresos
            .Where(p => p.IdUsuario == idUsuario && p.IdCurso == idCurso)
            .Select(p => (int?)p.Leccion)
            .FirstOrDefaultAsync();
        return Ok(new { leccion = leccion ?? 0 });
    }

    public record GuardarDto(int IdUsuario, int IdCurso, int Leccion);

    // Guarda el avance sin retroceder nunca
    [HttpPost]
    public async Task<IActionResult> Guardar(GuardarDto dto)
    {
        var p = await _db.Progresos.FindAsync(dto.IdUsuario, dto.IdCurso);
        int actual;
        if (p == null)
        {
            _db.Progresos.Add(new Progreso
            {
                IdUsuario = dto.IdUsuario,
                IdCurso = dto.IdCurso,
                Leccion = dto.Leccion
            });
            actual = dto.Leccion;
        }
        else
        {
            if (dto.Leccion > p.Leccion) p.Leccion = dto.Leccion;
            actual = p.Leccion;
        }
        await _db.SaveChangesAsync();
        return Ok(new { leccion = actual });
    }
}   
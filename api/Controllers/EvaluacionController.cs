using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class EvaluacionController : ControllerBase
{
    private const decimal NotaMinima = 0.6m;   // 60 % para aprobar
    private const int MaxIntentos = 100;   // intentos permitidos por curso
    private readonly AppDbContext _db;
    public EvaluacionController(AppDbContext db) => _db = db;

    static string[] LeerOpciones(string json)
    {
        try { return JsonSerializer.Deserialize<string[]>(json) ?? Array.Empty<string>(); }
        catch { return Array.Empty<string>(); }
    }

    // Índice de la opción correcta (-1 si no se puede determinar).
// Prioridad: texto exacto de la opción > letra (A, B...) > número desde 1
static int IndiceCorrecto(Pregunta p, string[] opciones)
{
    var r = p.Respuesta.Trim();

    for (int i = 0; i < opciones.Length; i++)
        if (string.Equals(r, opciones[i].Trim(), StringComparison.OrdinalIgnoreCase))
            return i;

    if (r.Length == 1 && char.IsLetter(r[0]))
    {
        int i = char.ToUpperInvariant(r[0]) - 'A';
        if (i >= 0 && i < opciones.Length) return i;
    }

    if (int.TryParse(r, out var n) && n >= 1 && n <= opciones.Length)
        return n - 1;

    return -1;
}

    // Preguntas del curso, SIN la respuesta correcta
    [HttpGet("{idCurso:int}")]
    public async Task<IActionResult> Preguntas(int idCurso)
    {
        var curso = await _db.Cursos
            .Where(c => c.IdCurso == idCurso)
            .Select(c => new { c.Materia, c.Subtitulo })
            .FirstOrDefaultAsync();
        if (curso == null) return NotFound(new { mensaje = "Curso no encontrado" });

        var filas = await _db.Preguntas
            .Where(p => p.IdCurso == idCurso)
            .OrderBy(p => p.Id)
            .Select(p => new { p.Id, p.Enunciado, p.Opciones, p.Puntaje })
            .ToListAsync();

        return Ok(new
        {
            curso = curso.Materia,
            subtitulo = curso.Subtitulo,
            preguntas = filas.Select(p => new
            {
                id = p.Id,
                enunciado = p.Enunciado,
                opciones = LeerOpciones(p.Opciones),
                puntaje = p.Puntaje
            })
        });
    }

    public record RespuestaDto(string IdPregunta, int Indice);
    public record EnviarDto(int IdUsuario, List<RespuestaDto> Respuestas);

    // Corrige, guarda en "evaluaciones" y devuelve el resultado
    [HttpPost("{idCurso:int}/enviar")]
    public async Task<IActionResult> Enviar(int idCurso, EnviarDto dto)
    {       
        var curso = await _db.Cursos
            .Where(c => c.IdCurso == idCurso)
            .Select(c => new { c.Materia, c.Subtitulo })
            .FirstOrDefaultAsync();
        if (curso == null) return NotFound(new { mensaje = "Curso no encontrado" });

        if (!await _db.Estudiantes.AnyAsync(e => e.IdUsuario == dto.IdUsuario))
            return BadRequest(new { mensaje = "Solo los estudiantes pueden hacer la evaluación" });

        var preguntas = await _db.Preguntas.Where(p => p.IdCurso == idCurso).ToListAsync();
        if (preguntas.Count == 0)
            return BadRequest(new { mensaje = "Este curso no tiene preguntas" });
        var previos = await _db.Evaluaciones
            .CountAsync(e => e.IdCurso == idCurso && e.IdUsuario == dto.IdUsuario);
        if (previos >= MaxIntentos)
            return BadRequest(new { mensaje = $"Ya usaste tus {MaxIntentos} intentos en esta evaluación" });
        decimal obtenido = 0, total = 0;
        int aciertos = 0;
        var detalle = new List<object>();

      foreach (var p in preguntas.OrderBy(p => p.Id))
{
    total += p.Puntaje;
    var opciones = LeerOpciones(p.Opciones);
    var elegida = dto.Respuestas.FirstOrDefault(r => r.IdPregunta == p.Id);
    int idx = elegida?.Indice ?? -1;
    int correctaIdx = IndiceCorrecto(p, opciones);

    bool ok = idx >= 0 && idx == correctaIdx;
    if (ok) { obtenido += p.Puntaje; aciertos++; }

    detalle.Add(new
    {
        id = p.Id,
        enunciado = p.Enunciado,
        correcta = ok,
        elegida = idx >= 0 && idx < opciones.Length ? opciones[idx] : null,
        respuestaCorrecta = correctaIdx >= 0 ? opciones[correctaIdx] : p.Respuesta
    });
}
        bool aprobado = total > 0 && obtenido / total >= NotaMinima;

        var nombre = curso.Subtitulo is null ? $"Evaluación de {curso.Materia}" : $"Evaluación: {curso.Subtitulo}";
        if (nombre.Length > 120) nombre = nombre[..120];

        _db.Evaluaciones.Add(new Evaluacion
        {
            IdCurso = idCurso,
            IdUsuario = dto.IdUsuario,
            Nombre = nombre,
            Fecha = DateOnly.FromDateTime(DateTime.Now),
            EstadoAprobado = aprobado,
            PuntajeObtenido = obtenido
        });
        await _db.SaveChangesAsync();

       return Ok(new
{
    puntajeObtenido = obtenido,
    puntajeTotal = total,
    porcentaje = total > 0 ? Math.Round(obtenido / total * 100, 0) : 0,
    aprobado,
    aciertos,
    totalPreguntas = preguntas.Count,
    intentosUsados = previos + 1,
    maxIntentos = MaxIntentos,
    detalle
});
    }
}
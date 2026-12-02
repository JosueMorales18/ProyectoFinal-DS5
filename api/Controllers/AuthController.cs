using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    public AuthController(AppDbContext db) => _db = db;

    public record LoginDto(string Correo, string Password);

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var u = await _db.Usuarios.FirstOrDefaultAsync(x => x.Correo == dto.Correo);
        if (u == null || u.Contrasena != dto.Password)
                  return Unauthorized(new { mensaje = "Credenciales incorrectas" });

        string? nombre = u.Rol switch
        {
            "estudiante" => await _db.Estudiantes
                .Where(e => e.IdUsuario == u.IdUsuario)
                .Select(e => e.Nombre).FirstOrDefaultAsync(),
            "profesor" => await _db.Profesores
                .Where(p => p.IdUsuario == u.IdUsuario)
                .Select(p => p.Nombre).FirstOrDefaultAsync(),
            _ => null
        };

        return Ok(new { id = u.IdUsuario, correo = u.Correo, rol = u.Rol, nombre });
    }
}
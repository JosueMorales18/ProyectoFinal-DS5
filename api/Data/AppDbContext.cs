using Microsoft.EntityFrameworkCore;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Estudiante> Estudiantes => Set<Estudiante>();
    public DbSet<Profesor> Profesores => Set<Profesor>();
    public DbSet<Curso> Cursos => Set<Curso>();
public DbSet<Pregunta> Preguntas => Set<Pregunta>();
public DbSet<Evaluacion> Evaluaciones => Set<Evaluacion>();
    public DbSet<Progreso> Progresos => Set<Progreso>();
}
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations.Schema;

[Table("progreso")]
[PrimaryKey(nameof(IdUsuario), nameof(IdCurso))]
public class Progreso
{
    public int IdUsuario { get; set; }
    public int IdCurso { get; set; }
    public int Leccion { get; set; }
}
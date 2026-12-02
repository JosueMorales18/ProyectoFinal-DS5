using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("evaluaciones")]
public class Evaluacion
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int IdEvaluacion { get; set; }
    public int IdCurso { get; set; }
    public int IdUsuario { get; set; }
    public string Nombre { get; set; } = "";
    public string? Descripcion { get; set; }
    public DateOnly Fecha { get; set; }
    public bool EstadoAprobado { get; set; }
    public decimal PuntajeObtenido { get; set; }
}
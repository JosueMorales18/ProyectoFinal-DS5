using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("profesor")]
public class Profesor
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.None)]
    public int IdUsuario { get; set; }
    public string Nombre { get; set; } = "";
    public string? Especialidad { get; set; }
    public int? Disponibilidad { get; set; }
    public string? Imagen { get; set; }
}
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("estudiante")]
public class Estudiante
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.None)]
    public int IdUsuario { get; set; }
    public string Nombre { get; set; } = "";
    public string Cedula { get; set; } = "";
    public string? Imagen { get; set; }
}
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("usuarios")]
public class Usuario
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int IdUsuario { get; set; }
    public string Correo { get; set; } = "";
    public string Contrasena { get; set; } = "";
    public string Rol { get; set; } = "";
}
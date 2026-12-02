using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

[Table("curso")]
public class Curso
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int IdCurso { get; set; }

    public int IdProfesorMateria { get; set; }

    public string Materia { get; set; } = "";

    public string? Descripcion { get; set; }

    public DateTime DiaInicio { get; set; }

    public DateTime DiaFinalizacion { get; set; }

    public int Disponibilidad { get; set; }

    public string? ContenidoDidactico { get; set; }

    // PDF del módulo. JsonIgnore evita que se envíe por error en las respuestas.
    [JsonIgnore]
    public byte[]? Modulo { get; set; }

  
    public string? Subtitulo { get; set; }

    public string? Imagen { get; set; }
}
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("preguntas")]
public class Pregunta
{
    [Key]
    [Column("pregunta")]
    public string Id { get; set; } = "";
    public int IdCurso { get; set; }
    public string Enunciado { get; set; } = "";
    public string Opciones { get; set; } = "[]";   // JSON: ["texto A","texto B",...]
    public string Respuesta { get; set; } = "";    // solo se usa al corregir; nunca se envía al navegador
    public decimal Puntaje { get; set; }
}
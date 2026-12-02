using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("quizzes")]
public class Quiz
{
    [Key]
    [Column("quiz")]
    public string Id { get; set; } = "";
    public int IdCurso { get; set; }
    public string Nombre { get; set; } = "";
    public string? Descripcion { get; set; }
}
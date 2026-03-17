namespace SvPet.Domain.Entities;

public class Post : SoftDeleteEntity
{
    public Guid PostId { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string Resumo { get; set; } = string.Empty;
    public string Conteudo { get; set; } = string.Empty;
    public string? FotoUrl { get; set; }
    /// <summary>Tags separadas por vírgula. Ex: "cuidados,saúde,higiene"</summary>
    public string? Tags { get; set; }
    public bool Publicado { get; set; }
    public DateTime? PublicadoEm { get; set; }
    public string AutorId { get; set; } = string.Empty;
    public string AutorNome { get; set; } = string.Empty;
}

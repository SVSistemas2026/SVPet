using SvPet.Domain.Enums;

namespace SvPet.Domain.Entities;

public class CategoriaFinanceira : SoftDeleteEntity
{
    public Guid CategoriaId { get; set; }
    public string Nome { get; set; } = string.Empty;
    public TipoLancamento Tipo { get; set; }
    public bool Ativo { get; set; } = true;
}

using SvPet.Domain.Enums;

namespace SvPet.Domain.Entities;

public class LancamentoFinanceiro : SoftDeleteEntity
{
    public Guid LancamentoId { get; set; }

    public TipoLancamento Tipo { get; set; }

    public string Descricao { get; set; } = string.Empty;

    public decimal Valor { get; set; }

    /// <summary>Data de competência do lançamento (UTC).</summary>
    public DateOnly DataLancamento { get; set; }

    public Guid CategoriaId { get; set; }
    public CategoriaFinanceira Categoria { get; set; } = null!;

    /// <summary>Vínculo opcional com agendamento (preenchido na receita automática).</summary>
    public Guid? AgendamentoId { get; set; }
    public Agendamento? Agendamento { get; set; }

    public string? Observacoes { get; set; }
}

namespace SvPet.Domain.Entities;

public class FichaAtendimento : BaseEntity
{
    public Guid FichaId { get; set; }

    public Guid AgendamentoId { get; set; }
    public Agendamento Agendamento { get; set; } = null!;

    public decimal? PesoKg { get; set; }

    public string? ObservacoesAtendimento { get; set; }

    /// <summary>Recomendações que serão exibidas ao Tutor.</summary>
    public string? RecomendacoesTutor { get; set; }

    /// <summary>UserId do funcionário que preencheu a ficha.</summary>
    public string FuncionarioId { get; set; } = string.Empty;
}

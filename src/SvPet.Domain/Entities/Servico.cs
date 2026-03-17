namespace SvPet.Domain.Entities;

public class Servico : SoftDeleteEntity
{
    public Guid ServicoId { get; set; }

    public string Nome { get; set; } = string.Empty;

    public string? Descricao { get; set; }

    /// <summary>Preço padrão do serviço (pode ser ajustado no agendamento).</summary>
    public decimal Preco { get; set; }

    /// <summary>Duração em minutos. Sobrescreve o DuracaoSlotMinutos da ConfiguracaoAgenda quando informado.</summary>
    public int DuracaoMinutos { get; set; } = 60;

    public bool Ativo { get; set; } = true;
}

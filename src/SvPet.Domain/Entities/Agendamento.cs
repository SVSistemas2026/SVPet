using SvPet.Domain.Enums;

namespace SvPet.Domain.Entities;

public class Agendamento : SoftDeleteEntity
{
    public Guid AgendamentoId { get; set; }

    public Guid TutorId { get; set; }
    public Tutor Tutor { get; set; } = null!;

    public Guid PetId { get; set; }
    public Pet Pet { get; set; } = null!;

    /// <summary>Serviço selecionado no momento do agendamento (opcional — retrocompat).</summary>
    public Guid? ServicoId { get; set; }
    public Servico? Servico { get; set; }

    /// <summary>Preço fixado no momento da reserva (snapshot do Servico.Preco).</summary>
    public decimal? PrecoFixado { get; set; }

    /// <summary>UTC</summary>
    public DateTime DataHoraInicio { get; set; }

    /// <summary>UTC — calculado a partir da duração do serviço ou da configuração.</summary>
    public DateTime DataHoraFim { get; set; }

    public StatusAgendamento Status { get; set; } = StatusAgendamento.Pendente;

    public string? Observacoes { get; set; }
    public string? MotivoCancelamento { get; set; }

    public FichaAtendimento? Ficha { get; set; }
}

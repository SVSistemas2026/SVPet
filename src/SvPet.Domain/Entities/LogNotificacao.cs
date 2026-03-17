using SvPet.Domain.Enums;

namespace SvPet.Domain.Entities;

public class LogNotificacao : BaseEntity
{
    public Guid LogId { get; set; }

    public Guid AgendamentoId { get; set; }
    public Agendamento Agendamento { get; set; } = null!;

    public EventoNotificacao Evento { get; set; }

    /// <summary>Número do destinatário (tutor) no formato E.164 sem o +.</summary>
    public string Destinatario { get; set; } = string.Empty;

    public string MensagemEnviada { get; set; } = string.Empty;

    public bool Sucesso { get; set; }

    public string? ErroDetalhes { get; set; }
}

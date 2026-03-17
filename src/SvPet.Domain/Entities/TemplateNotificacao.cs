using SvPet.Domain.Enums;

namespace SvPet.Domain.Entities;

public class TemplateNotificacao : BaseEntity
{
    public int Id { get; set; }

    public EventoNotificacao Evento { get; set; }

    /// <summary>
    /// Corpo da mensagem. Variáveis disponíveis:
    /// {{tutor_nome}}, {{pet_nome}}, {{servico_nome}}, {{data_hora}}, {{motivo_cancelamento}}
    /// </summary>
    public string Mensagem { get; set; } = string.Empty;

    public bool Ativo { get; set; } = true;
}

using SvPet.Domain.Enums;

namespace SvPet.Application.DTOs.Notificacoes;

public record ConfiguracaoWhatsAppDto(
    int Id,
    string InstanceUrl,
    string ApiKey,
    string InstanceName,
    int HorasAntesLembrete,
    bool Ativo
);

public record SalvarConfiguracaoWhatsAppDto(
    string InstanceUrl,
    string ApiKey,
    string InstanceName,
    int HorasAntesLembrete,
    bool Ativo
);

public record TemplateNotificacaoDto(
    int Id,
    EventoNotificacao Evento,
    string EventoLabel,
    string Mensagem,
    bool Ativo
);

public record SalvarTemplateDto(
    string Mensagem,
    bool Ativo
);

public record LogNotificacaoDto(
    Guid LogId,
    Guid AgendamentoId,
    EventoNotificacao Evento,
    string EventoLabel,
    string Destinatario,
    string MensagemEnviada,
    bool Sucesso,
    string? ErroDetalhes,
    DateTime CreatedAt
);

public record FiltroLogDto(
    int? Mes,
    int? Ano,
    bool? ApenasErros,
    Guid? AgendamentoId
);

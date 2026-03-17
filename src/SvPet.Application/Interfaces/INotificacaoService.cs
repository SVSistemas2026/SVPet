using SvPet.Application.DTOs.Notificacoes;
using SvPet.Domain.Enums;

namespace SvPet.Application.Interfaces;

public interface INotificacaoService
{
    // Configuração
    Task<ConfiguracaoWhatsAppDto> ObterConfiguracaoAsync(CancellationToken ct = default);
    Task<ConfiguracaoWhatsAppDto> SalvarConfiguracaoAsync(SalvarConfiguracaoWhatsAppDto dto, string userId, CancellationToken ct = default);

    // Templates
    Task<IEnumerable<TemplateNotificacaoDto>> ListarTemplatesAsync(CancellationToken ct = default);
    Task<TemplateNotificacaoDto> SalvarTemplateAsync(int id, SalvarTemplateDto dto, string userId, CancellationToken ct = default);

    // Envio
    Task EnviarAsync(Guid agendamentoId, EventoNotificacao evento, CancellationToken ct = default);

    // Logs
    Task<IEnumerable<LogNotificacaoDto>> ListarLogsAsync(FiltroLogDto filtro, CancellationToken ct = default);
}

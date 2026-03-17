using Hangfire;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;
using SvPet.Infrastructure.Data;

namespace SvPet.Infrastructure.Jobs;

public class LembreteAgendamentoJob(
    AppDbContext db,
    INotificacaoService notificacaoService,
    ILogger<LembreteAgendamentoJob> logger)
{
    /// <summary>
    /// Executado a cada 15 minutos pelo Hangfire.
    /// Encontra agendamentos que entrarão na janela de lembrete e ainda não receberam notificação.
    /// </summary>
    [AutomaticRetry(Attempts = 2)]
    public async Task ExecutarAsync()
    {
        var cfg = await db.ConfiguracaoWhatsApp.AsNoTracking().FirstOrDefaultAsync();
        if (cfg is null || !cfg.Ativo) return;

        var agora = DateTime.UtcNow;
        var limite = agora.AddHours(cfg.HorasAntesLembrete + 0.25); // +15min de tolerância

        // Busca agendamentos confirmados/pendentes na janela
        var agendamentos = await db.Agendamentos
            .AsNoTracking()
            .Where(a =>
                !a.IsDeleted
                && (a.Status == StatusAgendamento.Pendente || a.Status == StatusAgendamento.Confirmado)
                && a.DataHoraInicio > agora
                && a.DataHoraInicio <= limite)
            .Select(a => a.AgendamentoId)
            .ToListAsync();

        if (!agendamentos.Any()) return;

        // Filtra os que já receberam lembrete
        var jaNotificados = await db.LogsNotificacao
            .AsNoTracking()
            .Where(l =>
                l.Evento == EventoNotificacao.LembreteAntes
                && l.Sucesso
                && agendamentos.Contains(l.AgendamentoId))
            .Select(l => l.AgendamentoId)
            .ToListAsync();

        var pendentes = agendamentos.Except(jaNotificados).ToList();
        logger.LogInformation("Lembretes: {Total} agendamentos na janela, {Pendentes} sem lembrete.",
            agendamentos.Count, pendentes.Count);

        foreach (var id in pendentes)
        {
            // Enfileira cada envio individualmente (Hangfire fire-and-forget)
            BackgroundJob.Enqueue<INotificacaoService>(
                svc => svc.EnviarAsync(id, EventoNotificacao.LembreteAntes, CancellationToken.None));
        }
    }
}

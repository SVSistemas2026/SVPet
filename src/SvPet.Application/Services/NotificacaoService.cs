using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Notificacoes;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;
using SvPet.Domain.Enums;

namespace SvPet.Application.Services;

public class NotificacaoService(IAppDbContext db, IWhatsAppClient whatsApp) : INotificacaoService
{
    private static readonly Dictionary<EventoNotificacao, string> EventoLabels = new()
    {
        [EventoNotificacao.AgendamentoCriado]     = "Agendamento Criado",
        [EventoNotificacao.AgendamentoConfirmado] = "Agendamento Confirmado",
        [EventoNotificacao.LembreteAntes]         = "Lembrete",
        [EventoNotificacao.AgendamentoCancelado]  = "Agendamento Cancelado",
        [EventoNotificacao.AgendamentoConcluido]  = "Agendamento Concluído",
    };

    // ── Configuração ─────────────────────────────────────────────────────────

    public async Task<ConfiguracaoWhatsAppDto> ObterConfiguracaoAsync(CancellationToken ct = default)
    {
        var cfg = await db.ConfiguracaoWhatsApp.AsNoTracking().FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Configuração WhatsApp não encontrada. Execute o seed.");
        return MapearConfig(cfg);
    }

    public async Task<ConfiguracaoWhatsAppDto> SalvarConfiguracaoAsync(
        SalvarConfiguracaoWhatsAppDto dto, string userId, CancellationToken ct = default)
    {
        var cfg = await db.ConfiguracaoWhatsApp.FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Configuração WhatsApp não encontrada.");

        cfg.InstanceUrl      = dto.InstanceUrl;
        cfg.ApiKey           = dto.ApiKey;
        cfg.InstanceName     = dto.InstanceName;
        cfg.HorasAntesLembrete = dto.HorasAntesLembrete;
        cfg.Ativo            = dto.Ativo;
        cfg.UpdatedAt        = DateTime.UtcNow;
        cfg.UpdatedBy        = userId;

        await db.SaveChangesAsync(ct);
        return MapearConfig(cfg);
    }

    // ── Templates ────────────────────────────────────────────────────────────

    public async Task<IEnumerable<TemplateNotificacaoDto>> ListarTemplatesAsync(
        CancellationToken ct = default)
    {
        return await db.TemplatesNotificacao
            .AsNoTracking()
            .OrderBy(t => t.Evento)
            .Select(t => new TemplateNotificacaoDto(
                t.Id, t.Evento, EventoLabels[t.Evento], t.Mensagem, t.Ativo))
            .ToListAsync(ct);
    }

    public async Task<TemplateNotificacaoDto> SalvarTemplateAsync(
        int id, SalvarTemplateDto dto, string userId, CancellationToken ct = default)
    {
        var template = await db.TemplatesNotificacao
            .FirstOrDefaultAsync(t => t.Id == id, ct)
            ?? throw new NotFoundException("Template não encontrado.");

        template.Mensagem = dto.Mensagem;
        template.Ativo    = dto.Ativo;
        template.UpdatedAt = DateTime.UtcNow;
        template.UpdatedBy = userId;

        await db.SaveChangesAsync(ct);
        return new TemplateNotificacaoDto(
            template.Id, template.Evento, EventoLabels[template.Evento],
            template.Mensagem, template.Ativo);
    }

    // ── Envio ─────────────────────────────────────────────────────────────────

    public async Task EnviarAsync(
        Guid agendamentoId, EventoNotificacao evento, CancellationToken ct = default)
    {
        var cfg = await db.ConfiguracaoWhatsApp.AsNoTracking().FirstOrDefaultAsync(ct);
        if (cfg is null || !cfg.Ativo) return;

        var template = await db.TemplatesNotificacao
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Evento == evento && t.Ativo, ct);
        if (template is null) return;

        var ag = await db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Tutor).ThenInclude(t => t.Usuario)
            .Include(a => a.Pet)
            .Include(a => a.Servico)
            .FirstOrDefaultAsync(a => a.AgendamentoId == agendamentoId && !a.IsDeleted, ct);

        if (ag is null) return;

        var telefone = ag.Tutor.Telefone?.Replace(" ", "").Replace("-", "").Replace("(", "").Replace(")", "") ?? "";
        if (string.IsNullOrWhiteSpace(telefone)) return;

        // Garante formato E.164 sem o '+' — adiciona 55 se não começar com código de país
        if (!telefone.StartsWith("55")) telefone = "55" + telefone;

        var dataHoraBrt = ag.DataHoraInicio.AddHours(-3); // UTC→BRT para exibição
        var mensagem = template.Mensagem
            .Replace("{{tutor_nome}}", ag.Tutor.Usuario?.Nome ?? "")
            .Replace("{{pet_nome}}", ag.Pet?.Nome ?? "")
            .Replace("{{servico_nome}}", ag.Servico?.Nome ?? "Serviço não especificado")
            .Replace("{{data_hora}}", dataHoraBrt.ToString("dd/MM/yyyy 'às' HH:mm"))
            .Replace("{{motivo_cancelamento}}", ag.MotivoCancelamento ?? "");

        var log = new LogNotificacao
        {
            LogId = Guid.NewGuid(),
            AgendamentoId = agendamentoId,
            Evento = evento,
            Destinatario = telefone,
            MensagemEnviada = mensagem,
            CreatedAt = DateTime.UtcNow
        };

        try
        {
            await whatsApp.EnviarMensagemAsync(telefone, mensagem, ct);
            log.Sucesso = true;
        }
        catch (Exception ex)
        {
            log.Sucesso = false;
            log.ErroDetalhes = ex.Message.Length > 1000
                ? ex.Message[..1000]
                : ex.Message;
        }

        db.LogsNotificacao.Add(log);
        await db.SaveChangesAsync(ct);
    }

    // ── Logs ──────────────────────────────────────────────────────────────────

    public async Task<IEnumerable<LogNotificacaoDto>> ListarLogsAsync(
        FiltroLogDto filtro, CancellationToken ct = default)
    {
        var query = db.LogsNotificacao.AsNoTracking().Where(_ => true);

        if (filtro.Mes.HasValue && filtro.Ano.HasValue)
        {
            var inicio = new DateTime(filtro.Ano.Value, filtro.Mes.Value, 1, 0, 0, 0, DateTimeKind.Utc);
            var fim = inicio.AddMonths(1);
            query = query.Where(l => l.CreatedAt >= inicio && l.CreatedAt < fim);
        }

        if (filtro.ApenasErros == true)
            query = query.Where(l => !l.Sucesso);

        if (filtro.AgendamentoId.HasValue)
            query = query.Where(l => l.AgendamentoId == filtro.AgendamentoId.Value);

        return await query
            .OrderByDescending(l => l.CreatedAt)
            .Take(500)
            .Select(l => new LogNotificacaoDto(
                l.LogId, l.AgendamentoId, l.Evento,
                EventoLabels[l.Evento],
                l.Destinatario, l.MensagemEnviada,
                l.Sucesso, l.ErroDetalhes, l.CreatedAt))
            .ToListAsync(ct);
    }

    // ── Privado ───────────────────────────────────────────────────────────────

    private static ConfiguracaoWhatsAppDto MapearConfig(ConfiguracaoWhatsApp c) =>
        new(c.Id, c.InstanceUrl, c.ApiKey, c.InstanceName, c.HorasAntesLembrete, c.Ativo);
}

using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Dashboard;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.Application.Services;

public class DashboardService(IAppDbContext db) : IDashboardService
{
    private static readonly Dictionary<StatusAgendamento, string> StatusLabels = new()
    {
        [StatusAgendamento.Pendente]   = "Pendente",
        [StatusAgendamento.Confirmado] = "Confirmado",
        [StatusAgendamento.EmExecucao] = "Em Execução",
        [StatusAgendamento.Concluido]  = "Concluído",
        [StatusAgendamento.Cancelado]  = "Cancelado"
    };

    public async Task<DashboardAdminDto> ObterAdminAsync(CancellationToken ct = default)
    {
        var agora      = DateTime.UtcNow;
        var inicioDia  = agora.Date;
        var fimDia     = inicioDia.AddDays(1);
        var inicioSemana = inicioDia.AddDays(-(int)agora.DayOfWeek);
        var fimSemana  = inicioSemana.AddDays(7);
        var inicioMes  = new DateOnly(agora.Year, agora.Month, 1);
        var fimMes     = inicioMes.AddMonths(1).AddDays(-1);

        // ── Agendamentos ──────────────────────────────────────────────────────
        var agendamentosQuery = db.Agendamentos
            .AsNoTracking()
            .Where(a => !a.IsDeleted);

        var agendamentosHoje    = await agendamentosQuery.CountAsync(a => a.DataHoraInicio >= inicioDia && a.DataHoraInicio < fimDia, ct);
        var agendamentosSemana  = await agendamentosQuery.CountAsync(a => a.DataHoraInicio >= inicioSemana && a.DataHoraInicio < fimSemana, ct);
        var pendentes           = await agendamentosQuery.CountAsync(a => a.Status == StatusAgendamento.Pendente, ct);
        var emExecucao          = await agendamentosQuery.CountAsync(a => a.Status == StatusAgendamento.EmExecucao, ct);

        // Pets atendidos no mês (agendamentos concluídos)
        var inicioMesUtc = new DateTime(agora.Year, agora.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var petsAtendidos = await agendamentosQuery
            .Where(a => a.Status == StatusAgendamento.Concluido && a.DataHoraInicio >= inicioMesUtc)
            .Select(a => a.PetId)
            .Distinct()
            .CountAsync(ct);

        // ── Financeiro mês ────────────────────────────────────────────────────
        var lancamentos = await db.LancamentosFinanceiros
            .AsNoTracking()
            .Where(l => !l.IsDeleted && l.DataLancamento >= inicioMes && l.DataLancamento <= fimMes)
            .ToListAsync(ct);

        var receitaMes  = lancamentos.Where(l => l.Tipo == TipoLancamento.Receita).Sum(l => l.Valor);
        var despesasMes = lancamentos.Where(l => l.Tipo == TipoLancamento.Despesa).Sum(l => l.Valor);

        // ── Tutores ativos ────────────────────────────────────────────────────
        var tutoresAtivos = await db.Tutores.AsNoTracking().CountAsync(t => !t.IsDeleted, ct);

        // ── Próximos agendamentos (5) ─────────────────────────────────────────
        var proximos = await db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Tutor).ThenInclude(t => t.Usuario)
            .Include(a => a.Pet)
            .Include(a => a.Servico)
            .Where(a => !a.IsDeleted
                     && a.DataHoraInicio >= agora
                     && (a.Status == StatusAgendamento.Pendente || a.Status == StatusAgendamento.Confirmado))
            .OrderBy(a => a.DataHoraInicio)
            .Take(6)
            .ToListAsync(ct);

        var proximosDtos = proximos.Select(a => new AgendamentoDashboardDto(
            a.AgendamentoId,
            a.DataHoraInicio,
            a.Tutor?.Usuario?.Nome ?? "—",
            a.Pet?.Nome ?? "—",
            a.Servico?.Nome,
            StatusLabels.GetValueOrDefault(a.Status, a.Status.ToString())
        ));

        // ── Últimos lançamentos (5) ───────────────────────────────────────────
        var ultimosLanc = await db.LancamentosFinanceiros
            .AsNoTracking()
            .Where(l => !l.IsDeleted)
            .OrderByDescending(l => l.DataLancamento)
            .Take(5)
            .ToListAsync(ct);

        var ultimosDtos = ultimosLanc.Select(l => new LancamentoDashboardDto(
            l.LancamentoId,
            l.Descricao,
            l.Valor,
            (int)l.Tipo,
            l.Tipo == TipoLancamento.Receita ? "Receita" : "Despesa",
            l.DataLancamento
        ));

        return new DashboardAdminDto(
            agendamentosHoje, agendamentosSemana, pendentes, emExecucao,
            receitaMes, despesasMes, receitaMes - despesasMes,
            tutoresAtivos, petsAtendidos,
            proximosDtos, ultimosDtos);
    }

    public async Task<DashboardTutorDto> ObterTutorAsync(
        string tutorUsuarioId, CancellationToken ct = default)
    {
        var tutor = await db.Tutores.AsNoTracking()
            .FirstOrDefaultAsync(t => t.UsuarioId == tutorUsuarioId && !t.IsDeleted, ct);

        if (tutor is null)
            return new DashboardTutorDto(0, 0, 0, []);

        var agora = DateTime.UtcNow;

        var totalPets = await db.Pets.AsNoTracking()
            .CountAsync(p => p.TutorId == tutor.TutorId && !p.IsDeleted, ct);

        var agQuery = db.Agendamentos.AsNoTracking()
            .Where(a => a.TutorId == tutor.TutorId && !a.IsDeleted);

        var pendentes    = await agQuery.CountAsync(a => a.Status == StatusAgendamento.Pendente, ct);
        var confirmados  = await agQuery.CountAsync(a => a.Status == StatusAgendamento.Confirmado, ct);

        var proximos = await db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Pet)
            .Include(a => a.Servico)
            .Where(a => a.TutorId == tutor.TutorId
                     && !a.IsDeleted
                     && a.DataHoraInicio >= agora
                     && (a.Status == StatusAgendamento.Pendente || a.Status == StatusAgendamento.Confirmado))
            .OrderBy(a => a.DataHoraInicio)
            .Take(3)
            .ToListAsync(ct);

        var proximosDtos = proximos.Select(a => new AgendamentoDashboardDto(
            a.AgendamentoId,
            a.DataHoraInicio,
            string.Empty,
            a.Pet?.Nome ?? "—",
            a.Servico?.Nome,
            StatusLabels.GetValueOrDefault(a.Status, a.Status.ToString())
        ));

        return new DashboardTutorDto(totalPets, pendentes, confirmados, proximosDtos);
    }
}

using System.Text;
using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Relatorios;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.Application.Services;

public class RelatorioService(IAppDbContext db) : IRelatorioService
{
    private static readonly Dictionary<StatusAgendamento, string> StatusLabels = new()
    {
        [StatusAgendamento.Pendente]   = "Pendente",
        [StatusAgendamento.Confirmado] = "Confirmado",
        [StatusAgendamento.EmExecucao] = "Em Execução",
        [StatusAgendamento.Concluido]  = "Concluído",
        [StatusAgendamento.Cancelado]  = "Cancelado"
    };

    // ── Relatório de Agendamentos ─────────────────────────────────────────────

    public async Task<byte[]> GerarRelatorioAgendamentosAsync(
        FiltroRelatorioAgendamentosDto filtro, CancellationToken ct = default)
    {
        var dataInicioUtc = filtro.DataInicio.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
        var dataFimUtc    = filtro.DataFim.ToDateTime(TimeOnly.MaxValue, DateTimeKind.Utc);

        var query = db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Tutor).ThenInclude(t => t.Usuario)
            .Include(a => a.Pet)
            .Include(a => a.Servico)
            .Where(a => !a.IsDeleted
                     && a.DataHoraInicio >= dataInicioUtc
                     && a.DataHoraInicio <= dataFimUtc);

        if (filtro.Status.HasValue)
            query = query.Where(a => a.Status == filtro.Status.Value);

        if (filtro.TutorId.HasValue)
            query = query.Where(a => a.TutorId == filtro.TutorId.Value);

        var agendamentos = await query
            .OrderBy(a => a.DataHoraInicio)
            .ToListAsync(ct);

        var sb = new StringBuilder();
        sb.AppendLine("sep=;");
        sb.AppendLine("Data/Hora;Tutor;Telefone;Pet;Espécie;Serviço;Duração (min);Valor (R$);Status");

        foreach (var a in agendamentos)
        {
            var tutor    = a.Tutor?.Usuario?.Nome ?? a.TutorId.ToString();
            var telefone = a.Tutor?.Telefone ?? "";
            var pet      = a.Pet?.Nome ?? a.PetId.ToString();
            var especie  = a.Pet?.Especie.ToString() ?? "";
            var servico  = a.Servico?.Nome ?? "—";
            var duracao  = (int)(a.DataHoraFim - a.DataHoraInicio).TotalMinutes;
            var valor    = a.PrecoFixado.HasValue ? a.PrecoFixado.Value.ToString("F2") : "—";
            var status   = StatusLabels.GetValueOrDefault(a.Status, a.Status.ToString());
            var dataHora = a.DataHoraInicio.ToString("dd/MM/yyyy HH:mm");

            sb.AppendLine($"{Esc(dataHora)};{Esc(tutor)};{Esc(telefone)};{Esc(pet)};{Esc(especie)};{Esc(servico)};{duracao};{valor};{Esc(status)}");
        }

        // Rodapé resumo
        sb.AppendLine();
        sb.AppendLine($"Total de agendamentos;{agendamentos.Count}");
        sb.AppendLine($"Concluídos;{agendamentos.Count(a => a.Status == StatusAgendamento.Concluido)}");
        sb.AppendLine($"Cancelados;{agendamentos.Count(a => a.Status == StatusAgendamento.Cancelado)}");
        var totalReceita = agendamentos
            .Where(a => a.Status == StatusAgendamento.Concluido && a.PrecoFixado.HasValue)
            .Sum(a => a.PrecoFixado!.Value);
        sb.AppendLine($"Receita total (concluídos);{totalReceita:F2}");

        return Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(sb.ToString())).ToArray();
    }

    // ── Relatório Financeiro ──────────────────────────────────────────────────

    public async Task<byte[]> GerarRelatorioFinanceiroAsync(
        FiltroRelatorioFinanceiroDto filtro, CancellationToken ct = default)
    {
        var inicio = new DateOnly(filtro.Ano, filtro.Mes, 1);
        var fim    = inicio.AddMonths(1).AddDays(-1);

        var query = db.LancamentosFinanceiros
            .AsNoTracking()
            .Include(l => l.Categoria)
            .Where(l => !l.IsDeleted
                     && l.DataLancamento >= inicio
                     && l.DataLancamento <= fim);

        if (filtro.Tipo.HasValue)
            query = query.Where(l => l.Tipo == filtro.Tipo.Value);

        var lancamentos = await query
            .OrderBy(l => l.DataLancamento)
            .ThenBy(l => l.Tipo)
            .ToListAsync(ct);

        var sb = new StringBuilder();
        sb.AppendLine("sep=;");
        sb.AppendLine($"Relatório Financeiro — {filtro.Mes:D2}/{filtro.Ano}");
        sb.AppendLine();
        sb.AppendLine("Data;Descrição;Categoria;Tipo;Valor (R$);Auto (Agendamento)");

        foreach (var l in lancamentos)
        {
            var tipo  = l.Tipo == TipoLancamento.Receita ? "Receita" : "Despesa";
            var auto  = l.AgendamentoId.HasValue ? "Sim" : "Não";
            sb.AppendLine($"{l.DataLancamento:dd/MM/yyyy};{Esc(l.Descricao)};{Esc(l.Categoria?.Nome ?? "")};{tipo};{l.Valor:F2};{auto}");
        }

        // Resumo
        var totalReceitas = lancamentos.Where(l => l.Tipo == TipoLancamento.Receita).Sum(l => l.Valor);
        var totalDespesas = lancamentos.Where(l => l.Tipo == TipoLancamento.Despesa).Sum(l => l.Valor);

        sb.AppendLine();
        sb.AppendLine($"Total Receitas;{totalReceitas:F2}");
        sb.AppendLine($"Total Despesas;{totalDespesas:F2}");
        sb.AppendLine($"Saldo;{(totalReceitas - totalDespesas):F2}");

        return Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(sb.ToString())).ToArray();
    }

    // ── Histórico de Atendimentos por Pet ─────────────────────────────────────

    public async Task<byte[]> GerarRelatorioAtendimentosPetAsync(
        Guid petId, CancellationToken ct = default)
    {
        var pet = await db.Pets.AsNoTracking()
            .FirstOrDefaultAsync(p => p.PetId == petId && !p.IsDeleted, ct)
            ?? throw new NotFoundException("Pet não encontrado.");

        var atendimentos = await db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Servico)
            .Include(a => a.Ficha)
            .Where(a => a.PetId == petId && !a.IsDeleted && a.Status == StatusAgendamento.Concluido)
            .OrderByDescending(a => a.DataHoraInicio)
            .ToListAsync(ct);

        var sb = new StringBuilder();
        sb.AppendLine("sep=;");
        sb.AppendLine($"Histórico de Atendimentos — {pet.Nome} ({pet.Especie})");
        sb.AppendLine();
        sb.AppendLine("Data;Serviço;Duração (min);Peso (kg);Observações do Atendimento;Recomendações");

        foreach (var a in atendimentos)
        {
            var duracao = (int)(a.DataHoraFim - a.DataHoraInicio).TotalMinutes;
            var peso    = a.Ficha?.PesoKg?.ToString("F2") ?? "—";
            var obs     = a.Ficha?.ObservacoesAtendimento ?? "—";
            var rec     = a.Ficha?.RecomendacoesTutor ?? "—";
            var servico = a.Servico?.Nome ?? "—";
            var data    = a.DataHoraInicio.ToString("dd/MM/yyyy HH:mm");

            sb.AppendLine($"{Esc(data)};{Esc(servico)};{duracao};{peso};{Esc(obs)};{Esc(rec)}");
        }

        sb.AppendLine();
        sb.AppendLine($"Total de atendimentos;{atendimentos.Count}");

        return Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(sb.ToString())).ToArray();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /// <summary>Escapa campo CSV: envolve em aspas e duplica aspas internas.</summary>
    private static string Esc(string valor) =>
        $"\"{valor.Replace("\"", "\"\"")}\"";
}

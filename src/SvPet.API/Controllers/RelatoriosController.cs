using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Relatorios;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/relatorios")]
[Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
public class RelatoriosController : ControllerBase
{
    private readonly IRelatorioService _svc;
    public RelatoriosController(IRelatorioService svc) => _svc = svc;

    // ── Agendamentos ─────────────────────────────────────────────────────────

    /// <summary>
    /// Exporta CSV de agendamentos no período.
    /// Exemplo: GET /api/relatorios/agendamentos?dataInicio=2025-01-01&dataFim=2025-01-31
    /// </summary>
    [HttpGet("agendamentos")]
    public async Task<IActionResult> Agendamentos(
        [FromQuery] DateOnly dataInicio,
        [FromQuery] DateOnly dataFim,
        [FromQuery] StatusAgendamento? status,
        [FromQuery] Guid? tutorId,
        CancellationToken ct)
    {
        if (dataFim < dataInicio)
            return BadRequest(new { detail = "dataFim deve ser maior ou igual a dataInicio." });

        var filtro = new FiltroRelatorioAgendamentosDto(dataInicio, dataFim, status, tutorId);
        var bytes  = await _svc.GerarRelatorioAgendamentosAsync(filtro, ct);
        var nome   = $"agendamentos_{dataInicio:yyyyMMdd}_{dataFim:yyyyMMdd}.csv";

        return File(bytes, "text/csv; charset=utf-8", nome);
    }

    // ── Financeiro ───────────────────────────────────────────────────────────

    /// <summary>
    /// Exporta CSV financeiro do mês.
    /// Exemplo: GET /api/relatorios/financeiro?mes=1&ano=2025
    /// </summary>
    [HttpGet("financeiro")]
    public async Task<IActionResult> Financeiro(
        [FromQuery] int? mes, [FromQuery] int? ano,
        [FromQuery] TipoLancamento? tipo,
        CancellationToken ct)
    {
        var now    = DateTime.UtcNow;
        var filtro = new FiltroRelatorioFinanceiroDto(mes ?? now.Month, ano ?? now.Year, tipo);
        var bytes  = await _svc.GerarRelatorioFinanceiroAsync(filtro, ct);
        var nome   = $"financeiro_{filtro.Ano}{filtro.Mes:D2}.csv";

        return File(bytes, "text/csv; charset=utf-8", nome);
    }

    // ── Histórico Pet ────────────────────────────────────────────────────────

    /// <summary>
    /// Exporta CSV com histórico de atendimentos concluídos de um pet.
    /// </summary>
    [HttpGet("pets/{petId:guid}/atendimentos")]
    public async Task<IActionResult> AtendimentosPet(Guid petId, CancellationToken ct)
    {
        var bytes = await _svc.GerarRelatorioAtendimentosPetAsync(petId, ct);
        var nome  = $"atendimentos_pet_{petId:N}.csv";

        return File(bytes, "text/csv; charset=utf-8", nome);
    }
}

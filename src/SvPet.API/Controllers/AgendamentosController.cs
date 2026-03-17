using System.Security.Claims;
using Hangfire;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Agenda;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/agendamentos")]
[Authorize]
public class AgendamentosController : ControllerBase
{
    private readonly IAgendaService _agenda;
    private readonly IFinanceiroService _financeiro;

    public AgendamentosController(IAgendaService agenda, IFinanceiroService financeiro)
    {
        _agenda = agenda;
        _financeiro = financeiro;
    }

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    private bool IsAdmin => User.IsInRole(PerfilUsuario.Admin);
    private bool IsFuncionario => User.IsInRole(PerfilUsuario.Funcionario);
    private bool IsPrivilegiado => IsAdmin || IsFuncionario;

    // ── Listagem ────────────────────────────────────────────────────────────

    [HttpGet]
    public async Task<IActionResult> Listar(
        [FromQuery] int? mes, [FromQuery] int? ano,
        [FromQuery] Guid? tutorId, [FromQuery] StatusAgendamento? status,
        CancellationToken ct)
    {
        if (!IsPrivilegiado)
            return Ok(await _agenda.ListarMeusAsync(UserId, mes, ano, ct));

        var filtro = new FiltroAgendaDto(mes, ano, tutorId, status);
        return Ok(await _agenda.ListarAsync(filtro, ct));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Obter(Guid id, CancellationToken ct)
    {
        var ag = await _agenda.ObterPorIdAsync(id, UserId, IsPrivilegiado, ct);
        return Ok(ag);
    }

    // ── Criação ─────────────────────────────────────────────────────────────

    [HttpPost]
    [Authorize(Roles = PerfilUsuario.Tutor)]
    public async Task<IActionResult> Criar([FromBody] CriarAgendamentoDto dto, CancellationToken ct)
    {
        var ag = await _agenda.CriarAsync(dto, UserId, ct);
        // Dispara notificação em background
        BackgroundJob.Enqueue<INotificacaoService>(
            svc => svc.EnviarAsync(ag.AgendamentoId, EventoNotificacao.AgendamentoCriado, CancellationToken.None));
        return CreatedAtAction(nameof(Obter), new { id = ag.AgendamentoId }, ag);
    }

    // ── Remarcar ────────────────────────────────────────────────────────────

    [HttpPut("{id:guid}/remarcar")]
    public async Task<IActionResult> Remarcar(
        Guid id, [FromBody] RemarcarAgendamentoDto dto, CancellationToken ct)
    {
        var ag = await _agenda.RemarcarAsync(id, dto, UserId, IsPrivilegiado, ct);
        return Ok(ag);
    }

    // ── Cancelar ────────────────────────────────────────────────────────────

    [HttpPut("{id:guid}/cancelar")]
    public async Task<IActionResult> Cancelar(
        Guid id, [FromBody] CancelarAgendamentoDto dto, CancellationToken ct)
    {
        var ag = await _agenda.CancelarAsync(id, dto, UserId, IsPrivilegiado, ct);
        BackgroundJob.Enqueue<INotificacaoService>(
            svc => svc.EnviarAsync(ag.AgendamentoId, EventoNotificacao.AgendamentoCancelado, CancellationToken.None));
        return Ok(ag);
    }

    // ── Transições de status (Admin/Funcionario) ────────────────────────────

    [HttpPut("{id:guid}/confirmar")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> Confirmar(Guid id, CancellationToken ct)
    {
        await _agenda.AlterarStatusAsync(id, StatusAgendamento.Confirmado, UserId, ct);
        BackgroundJob.Enqueue<INotificacaoService>(
            svc => svc.EnviarAsync(id, EventoNotificacao.AgendamentoConfirmado, CancellationToken.None));
        return NoContent();
    }

    [HttpPut("{id:guid}/iniciar")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> Iniciar(Guid id, CancellationToken ct)
    {
        await _agenda.AlterarStatusAsync(id, StatusAgendamento.EmExecucao, UserId, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/concluir")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> Concluir(Guid id, CancellationToken ct)
    {
        await _agenda.AlterarStatusAsync(id, StatusAgendamento.Concluido, UserId, ct);
        // Gera lançamento financeiro automático (receita)
        await _financeiro.RegistrarReceitaAgendamentoAsync(id, UserId, ct);
        BackgroundJob.Enqueue<INotificacaoService>(
            svc => svc.EnviarAsync(id, EventoNotificacao.AgendamentoConcluido, CancellationToken.None));
        return NoContent();
    }
}

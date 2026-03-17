using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Agenda;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/agenda")]
[Authorize]
public class AgendaController : ControllerBase
{
    private readonly IAgendaService _agenda;
    public AgendaController(IAgendaService agenda) => _agenda = agenda;

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    // ── Configuração ────────────────────────────────────────────────────────

    [HttpGet("configuracao")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> ObterConfiguracao(CancellationToken ct)
        => Ok(await _agenda.ObterConfiguracaoAsync(ct));

    [HttpPut("configuracao")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> SalvarConfiguracao(
        [FromBody] SalvarConfiguracaoAgendaDto dto, CancellationToken ct)
    {
        var resultado = await _agenda.SalvarConfiguracaoAsync(dto, UserId, ct);
        return Ok(resultado);
    }

    // ── Bloqueios ───────────────────────────────────────────────────────────

    [HttpGet("bloqueios")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> ListarBloqueios(
        [FromQuery] int mes, [FromQuery] int ano, CancellationToken ct)
        => Ok(await _agenda.ListarBloqueiosAsync(mes, ano, ct));

    [HttpGet("bloqueios/{id:guid}")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> ObterBloqueio(Guid id, CancellationToken ct)
    {
        var b = await _agenda.ObterBloqueioAsync(id, ct);
        return b is null ? NotFound() : Ok(b);
    }

    [HttpPost("bloqueios")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> CriarBloqueio(
        [FromBody] CriarBloqueioDto dto, CancellationToken ct)
    {
        var resultado = await _agenda.CriarBloqueioAsync(dto, UserId, ct);
        return CreatedAtAction(nameof(ObterBloqueio), new { id = resultado.BloqueioId }, resultado);
    }

    [HttpDelete("bloqueios/{id:guid}")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> RemoverBloqueio(Guid id, CancellationToken ct)
    {
        await _agenda.RemoverBloqueioAsync(id, UserId, ct);
        return NoContent();
    }

    // ── Slots disponíveis ───────────────────────────────────────────────────

    [HttpGet("slots")]
    public async Task<IActionResult> ObterSlots(
        [FromQuery] DateOnly data,
        [FromQuery] Guid? servicoId,
        CancellationToken ct)
        => Ok(await _agenda.ObterSlotsDisponiveisAsync(data, servicoId, ct));
}

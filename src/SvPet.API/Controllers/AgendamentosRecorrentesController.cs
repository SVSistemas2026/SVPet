using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Agenda;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/agendamentos-recorrentes")]
[Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
public class AgendamentosRecorrentesController : ControllerBase
{
    private readonly IAgendaService _agenda;
    public AgendamentosRecorrentesController(IAgendaService agenda) => _agenda = agenda;

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet]
    public async Task<IActionResult> Listar(CancellationToken ct)
        => Ok(await _agenda.ListarRecorrentesAsync(ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> ObterPorId(Guid id, CancellationToken ct)
        => Ok(await _agenda.ObterRecorrentePorIdAsync(id, ct));

    [HttpPost]
    public async Task<IActionResult> Criar(
        [FromBody] CriarAgendamentoRecorrenteDto dto, CancellationToken ct)
    {
        var resultado = await _agenda.CriarRecorrenteAsync(dto, UserId, ct);
        return CreatedAtAction(nameof(ObterPorId),
            new { id = resultado.AgendamentoRecorrenteId }, resultado);
    }

    [HttpPatch("{id:guid}/ativo")]
    public async Task<IActionResult> AlterarAtivo(
        Guid id, [FromBody] bool ativo, CancellationToken ct)
        => Ok(await _agenda.AlterarAtivoRecorrenteAsync(id, ativo, UserId, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Remover(Guid id, CancellationToken ct)
    {
        await _agenda.RemoverRecorrenteAsync(id, UserId, ct);
        return NoContent();
    }
}

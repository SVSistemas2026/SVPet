using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Financeiro;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/financeiro/lancamentos")]
[Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
public class LancamentosController : ControllerBase
{
    private readonly IFinanceiroService _svc;
    public LancamentosController(IFinanceiroService svc) => _svc = svc;

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    private bool IsAdmin => User.IsInRole(PerfilUsuario.Admin);

    // ── Dashboard ────────────────────────────────────────────────────────────

    [HttpGet("resumo")]
    public async Task<IActionResult> Resumo([FromQuery] int? mes, [FromQuery] int? ano, CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        return Ok(await _svc.ObterResumoAsync(mes ?? now.Month, ano ?? now.Year, ct));
    }

    // ── CRUD ─────────────────────────────────────────────────────────────────

    [HttpGet]
    public async Task<IActionResult> Listar(
        [FromQuery] int? mes, [FromQuery] int? ano,
        [FromQuery] TipoLancamento? tipo, [FromQuery] Guid? categoriaId,
        CancellationToken ct)
    {
        var filtro = new FiltroLancamentoDto(mes, ano, tipo, categoriaId);
        return Ok(await _svc.ListarAsync(filtro, ct));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Obter(Guid id, CancellationToken ct)
        => Ok(await _svc.ObterPorIdAsync(id, ct));

    [HttpPost]
    public async Task<IActionResult> Criar([FromBody] CriarLancamentoDto dto, CancellationToken ct)
    {
        var l = await _svc.CriarAsync(dto, UserId, ct);
        return CreatedAtAction(nameof(Obter), new { id = l.LancamentoId }, l);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Atualizar(Guid id, [FromBody] AtualizarLancamentoDto dto, CancellationToken ct)
        => Ok(await _svc.AtualizarAsync(id, dto, UserId, ct));

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Remover(Guid id, CancellationToken ct)
    {
        await _svc.RemoverAsync(id, UserId, ct);
        return NoContent();
    }
}

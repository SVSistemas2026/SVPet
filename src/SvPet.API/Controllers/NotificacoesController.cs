using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Notificacoes;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/notificacoes")]
[Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
public class NotificacoesController : ControllerBase
{
    private readonly INotificacaoService _svc;
    public NotificacoesController(INotificacaoService svc) => _svc = svc;

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    // ── Configuração ────────────────────────────────────────────────────────

    [HttpGet("configuracao")]
    public async Task<IActionResult> ObterConfiguracao(CancellationToken ct)
        => Ok(await _svc.ObterConfiguracaoAsync(ct));

    [HttpPut("configuracao")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> SalvarConfiguracao(
        [FromBody] SalvarConfiguracaoWhatsAppDto dto, CancellationToken ct)
        => Ok(await _svc.SalvarConfiguracaoAsync(dto, UserId, ct));

    // ── Templates ───────────────────────────────────────────────────────────

    [HttpGet("templates")]
    public async Task<IActionResult> ListarTemplates(CancellationToken ct)
        => Ok(await _svc.ListarTemplatesAsync(ct));

    [HttpPut("templates/{id:int}")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> SalvarTemplate(
        int id, [FromBody] SalvarTemplateDto dto, CancellationToken ct)
        => Ok(await _svc.SalvarTemplateAsync(id, dto, UserId, ct));

    // ── Logs ────────────────────────────────────────────────────────────────

    [HttpGet("logs")]
    public async Task<IActionResult> ListarLogs(
        [FromQuery] int? mes, [FromQuery] int? ano,
        [FromQuery] bool? apenasErros,
        [FromQuery] Guid? agendamentoId,
        CancellationToken ct)
    {
        var filtro = new FiltroLogDto(mes, ano, apenasErros, agendamentoId);
        return Ok(await _svc.ListarLogsAsync(filtro, ct));
    }
}

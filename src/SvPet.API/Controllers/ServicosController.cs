using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Servicos;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/servicos")]
public class ServicosController : ControllerBase
{
    private readonly IServicoService _svc;
    public ServicosController(IServicoService svc) => _svc = svc;

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    /// <summary>Lista serviços. Qualquer um pode ver os ativos; Admin/Func veem todos.</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Listar([FromQuery] bool apenasAtivos = true, CancellationToken ct = default)
    {
        var isPrivilegiado = User.Identity?.IsAuthenticated == true &&
            (User.IsInRole(PerfilUsuario.Admin) || User.IsInRole(PerfilUsuario.Funcionario));

        return Ok(await _svc.ListarAsync(apenasAtivos || !isPrivilegiado, ct));
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> Obter(Guid id, CancellationToken ct)
        => Ok(await _svc.ObterPorIdAsync(id, ct));

    [HttpPost]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Criar([FromBody] CriarServicoDto dto, CancellationToken ct)
    {
        var resultado = await _svc.CriarAsync(dto, UserId, ct);
        return CreatedAtAction(nameof(Obter), new { id = resultado.ServicoId }, resultado);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> Atualizar(
        Guid id, [FromBody] AtualizarServicoDto dto, CancellationToken ct)
        => Ok(await _svc.AtualizarAsync(id, dto, UserId, ct));

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Remover(Guid id, CancellationToken ct)
    {
        await _svc.RemoverAsync(id, UserId, ct);
        return NoContent();
    }
}

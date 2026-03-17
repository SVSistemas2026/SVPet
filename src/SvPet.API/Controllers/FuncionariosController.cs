using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Funcionarios;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/funcionarios")]
[Authorize(Roles = PerfilUsuario.Admin)]
public class FuncionariosController : ControllerBase
{
    private readonly IFuncionarioService _svc;
    public FuncionariosController(IFuncionarioService svc) => _svc = svc;

    private string AdminId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet]
    public async Task<IActionResult> Listar(CancellationToken ct)
        => Ok(await _svc.ListarAsync(ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Obter(Guid id, CancellationToken ct)
        => Ok(await _svc.ObterPorIdAsync(id, ct));

    [HttpPost]
    public async Task<IActionResult> Criar([FromBody] CriarFuncionarioDto dto, CancellationToken ct)
    {
        var f = await _svc.CriarAsync(dto, AdminId, ct);
        return CreatedAtAction(nameof(Obter), new { id = f.FuncionarioId }, f);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Atualizar(Guid id, [FromBody] AtualizarFuncionarioDto dto, CancellationToken ct)
        => Ok(await _svc.AtualizarAsync(id, dto, AdminId, ct));

    [HttpPut("{id:guid}/ativar")]
    public async Task<IActionResult> Ativar(Guid id, CancellationToken ct)
    {
        await _svc.AtivarAsync(id, AdminId, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/desativar")]
    public async Task<IActionResult> Desativar(Guid id, CancellationToken ct)
    {
        await _svc.DesativarAsync(id, AdminId, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/resetar-senha")]
    public async Task<IActionResult> ResetarSenha(Guid id, [FromBody] ResetarSenhaDto dto, CancellationToken ct)
    {
        await _svc.ResetarSenhaAsync(id, dto, ct);
        return NoContent();
    }
}

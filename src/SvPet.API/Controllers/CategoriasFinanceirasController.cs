using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Financeiro;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/financeiro/categorias")]
[Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
public class CategoriasFinanceirasController : ControllerBase
{
    private readonly IFinanceiroService _svc;
    public CategoriasFinanceirasController(IFinanceiroService svc) => _svc = svc;

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet]
    public async Task<IActionResult> Listar([FromQuery] bool apenasAtivas = false, CancellationToken ct = default)
        => Ok(await _svc.ListarCategoriasAsync(apenasAtivas, ct));

    [HttpPost]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Criar([FromBody] CriarCategoriaDto dto, CancellationToken ct)
    {
        var cat = await _svc.CriarCategoriaAsync(dto, UserId, ct);
        return CreatedAtAction(nameof(Listar), new { }, cat);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Atualizar(Guid id, [FromBody] AtualizarCategoriaDto dto, CancellationToken ct)
        => Ok(await _svc.AtualizarCategoriaAsync(id, dto, UserId, ct));

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Remover(Guid id, CancellationToken ct)
    {
        await _svc.RemoverCategoriaAsync(id, UserId, ct);
        return NoContent();
    }
}

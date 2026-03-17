using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Servicos;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/agendamentos/{agendamentoId:guid}/ficha")]
[Authorize]
public class FichaAtendimentoController : ControllerBase
{
    private readonly IFichaService _svc;
    public FichaAtendimentoController(IFichaService svc) => _svc = svc;

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    private bool IsAdmin => User.IsInRole(PerfilUsuario.Admin) || User.IsInRole(PerfilUsuario.Funcionario);

    [HttpGet]
    public async Task<IActionResult> Obter(Guid agendamentoId, CancellationToken ct)
    {
        var ficha = await _svc.ObterPorAgendamentoAsync(agendamentoId, UserId, IsAdmin, ct);
        return ficha is null ? NotFound() : Ok(ficha);
    }

    [HttpPut]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> Salvar(
        Guid agendamentoId, [FromBody] SalvarFichaDto dto, CancellationToken ct)
    {
        var resultado = await _svc.SalvarAsync(agendamentoId, dto, UserId, ct);
        return Ok(resultado);
    }
}

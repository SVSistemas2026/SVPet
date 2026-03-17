using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _svc;
    public DashboardController(IDashboardService svc) => _svc = svc;

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet("admin")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> Admin(CancellationToken ct)
        => Ok(await _svc.ObterAdminAsync(ct));

    [HttpGet("tutor")]
    [Authorize(Roles = PerfilUsuario.Tutor)]
    public async Task<IActionResult> Tutor(CancellationToken ct)
        => Ok(await _svc.ObterTutorAsync(UserId, ct));
}

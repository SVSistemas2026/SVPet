using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Auth;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/autenticacao")]
[Produces("application/json")]
public class AutenticacaoController(IAuthService authService) : ControllerBase
{
    /// <summary>Registra um novo Tutor.</summary>
    [HttpPost("registrar")]
    [ProducesResponseType(typeof(AuthResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Registrar(
        [FromBody] RegistrarRequestDto dto,
        CancellationToken ct)
    {
        var resultado = await authService.RegistrarAsync(dto, ct);
        return Created(string.Empty, resultado);
    }

    /// <summary>Realiza login com email e senha.</summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(AuthResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login(
        [FromBody] LoginRequestDto dto,
        CancellationToken ct)
    {
        var resultado = await authService.LoginAsync(dto, ct);
        return Ok(resultado);
    }

    /// <summary>Retorna dados do usuário autenticado.</summary>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(MeResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Me(CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var resultado = await authService.MeAsync(userId, ct);
        return Ok(resultado);
    }

    /// <summary>Renova o access token usando o refresh token.</summary>
    [HttpPost("refresh")]
    [ProducesResponseType(typeof(AuthResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Refresh(
        [FromBody] RefreshTokenRequestDto dto,
        CancellationToken ct)
    {
        var resultado = await authService.RefreshAsync(dto, ct);
        return Ok(resultado);
    }

    /// <summary>Cria usuário com qualquer perfil (apenas Admin).</summary>
    [HttpPost("usuarios")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    [ProducesResponseType(typeof(UsuarioInfoDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CriarUsuario(
        [FromBody] CriarUsuarioRequestDto dto,
        CancellationToken ct)
    {
        var resultado = await authService.CriarUsuarioAsync(dto, ct);
        return Created(string.Empty, resultado);
    }
}

using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Blog;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/posts")]
public class PostsController : ControllerBase
{
    private readonly IPostService _svc;
    public PostsController(IPostService svc) => _svc = svc;

    private string? UserId => User.FindFirstValue(ClaimTypes.NameIdentifier);
    private string? UserName => User.FindFirstValue(ClaimTypes.Name)
                                ?? User.FindFirstValue("name")
                                ?? "Admin";
    private bool IsAdmin => User.IsInRole(PerfilUsuario.Admin);

    // ── Listagem pública ─────────────────────────────────────────────────────

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Listar(
        [FromQuery] string? busca, [FromQuery] string? tag,
        [FromQuery] bool admin = false, CancellationToken ct = default)
    {
        // Admin autenticado pode ver rascunhos; demais veem apenas publicados
        var apenasPublicados = !(admin && User.Identity?.IsAuthenticated == true && IsAdmin);
        var filtro = new FiltroPostDto(busca, tag, apenasPublicados ? true : null);
        return Ok(await _svc.ListarAsync(filtro, ct));
    }

    [HttpGet("slug/{slug}")]
    [AllowAnonymous]
    public async Task<IActionResult> ObterPorSlug(string slug, CancellationToken ct)
    {
        var apenasPublicado = !(User.Identity?.IsAuthenticated == true && IsAdmin);
        return Ok(await _svc.ObterPorSlugAsync(slug, apenasPublicado, ct));
    }

    [HttpGet("{id:guid}")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    public async Task<IActionResult> Obter(Guid id, CancellationToken ct)
        => Ok(await _svc.ObterPorIdAsync(id, ct));

    // ── CRUD Admin ───────────────────────────────────────────────────────────

    [HttpPost]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Criar([FromBody] CriarPostDto dto, CancellationToken ct)
    {
        var post = await _svc.CriarAsync(dto, UserId!, UserName!, ct);
        return CreatedAtAction(nameof(Obter), new { id = post.PostId }, post);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Atualizar(
        Guid id, [FromBody] AtualizarPostDto dto, CancellationToken ct)
        => Ok(await _svc.AtualizarAsync(id, dto, UserId!, ct));

    [HttpPut("{id:guid}/publicar")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Publicar(Guid id, CancellationToken ct)
    {
        await _svc.PublicarAsync(id, UserId!, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/despublicar")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Despublicar(Guid id, CancellationToken ct)
    {
        await _svc.DespublicarAsync(id, UserId!, ct);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    public async Task<IActionResult> Remover(Guid id, CancellationToken ct)
    {
        await _svc.RemoverAsync(id, UserId!, ct);
        return NoContent();
    }
}

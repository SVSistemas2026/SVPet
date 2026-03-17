using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Comum;
using SvPet.Application.DTOs.Pets;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Produces("application/json")]
[Authorize]
public class PetsController(IPetService petService, ITutorService tutorService) : ControllerBase
{
    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    private bool IsAdmin => User.IsInRole(PerfilUsuario.Admin);

    // ── Área do Tutor ─────────────────────────────────────────────────────────

    /// <summary>Lista os pets do Tutor autenticado.</summary>
    [HttpGet("api/meus-pets")]
    [Authorize(Roles = PerfilUsuario.Tutor)]
    [ProducesResponseType(typeof(PagedResultDto<PetDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> MeusPets(
        [FromQuery] PaginacaoRequestDto paginacao, CancellationToken ct)
    {
        var tutor = await tutorService.ObterOuCriarPorUsuarioIdAsync(UserId, ct);
        var resultado = await petService.ListarPorTutorAsync(tutor.TutorId, paginacao, ct);
        return Ok(resultado);
    }

    /// <summary>Lista todos os pets do Tutor (sem paginação, para selects).</summary>
    [HttpGet("api/meus-pets/todos")]
    [Authorize(Roles = PerfilUsuario.Tutor)]
    [ProducesResponseType(typeof(IEnumerable<PetDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> MeusTodosPets(CancellationToken ct)
    {
        var tutor = await tutorService.ObterOuCriarPorUsuarioIdAsync(UserId, ct);
        var resultado = await petService.ListarPorTutorAsync(tutor.TutorId,
            new PaginacaoRequestDto { Pagina = 1, TamanhoPagina = 50 }, ct);
        return Ok(resultado.Items);
    }

    /// <summary>Cria um pet para o Tutor autenticado.</summary>
    [HttpPost("api/meus-pets")]
    [Authorize(Roles = PerfilUsuario.Tutor)]
    [ProducesResponseType(typeof(PetDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CriarMeuPet(
        [FromBody] CriarPetDto dto, CancellationToken ct)
    {
        var tutor = await tutorService.ObterOuCriarPorUsuarioIdAsync(UserId, ct);
        var resultado = await petService.CriarAsync(tutor.TutorId, dto, UserId, ct);
        return Created($"api/pets/{resultado.PetId}", resultado);
    }

    // ── Compartilhado (Admin/Funcionario/Tutor-próprio) ───────────────────────

    /// <summary>Retorna detalhe de um pet.</summary>
    [HttpGet("api/pets/{id:guid}")]
    [ProducesResponseType(typeof(PetDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObterPorId(Guid id, CancellationToken ct)
    {
        var isAdminOuFunc = IsAdmin || User.IsInRole(PerfilUsuario.Funcionario);
        var resultado = await petService.ObterPorIdAsync(id, UserId, isAdminOuFunc, ct);
        return Ok(resultado);
    }

    /// <summary>Atualiza um pet.</summary>
    [HttpPut("api/pets/{id:guid}")]
    [ProducesResponseType(typeof(PetDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Atualizar(
        Guid id, [FromBody] AtualizarPetDto dto, CancellationToken ct)
    {
        var resultado = await petService.AtualizarAsync(id, dto, UserId, IsAdmin, ct);
        return Ok(resultado);
    }

    /// <summary>Remove (soft delete) um pet.</summary>
    [HttpDelete("api/pets/{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Remover(Guid id, CancellationToken ct)
    {
        await petService.RemoverAsync(id, UserId, IsAdmin, ct);
        return NoContent();
    }

    /// <summary>Histórico de atendimentos (prontuário) de um pet.</summary>
    [HttpGet("api/pets/{id:guid}/historico")]
    [ProducesResponseType(typeof(IEnumerable<HistoricoAtendimentoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Historico(Guid id, CancellationToken ct)
    {
        var isAdminOuFunc = IsAdmin || User.IsInRole(PerfilUsuario.Funcionario);
        var resultado = await petService.HistoricoAsync(id, UserId, isAdminOuFunc, ct);
        return Ok(resultado);
    }
}

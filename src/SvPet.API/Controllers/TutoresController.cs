using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Comum;
using SvPet.Application.DTOs.Pets;
using SvPet.Application.DTOs.Tutores;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/tutores")]
[Produces("application/json")]
[Authorize]
public class TutoresController(ITutorService tutorService, IPetService petService) : ControllerBase
{
    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    private bool IsAdmin => User.IsInRole(PerfilUsuario.Admin);
    private bool IsAdminOuFuncionario =>
        User.IsInRole(PerfilUsuario.Admin) || User.IsInRole(PerfilUsuario.Funcionario);

    // ── Admin / Funcionario ───────────────────────────────────────────────────

    /// <summary>Lista todos os tutores com paginação e filtro.</summary>
    [HttpGet]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    [ProducesResponseType(typeof(PagedResultDto<TutorResumoDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar(
        [FromQuery] PaginacaoRequestDto paginacao, CancellationToken ct)
    {
        var resultado = await tutorService.ListarAsync(paginacao, ct);
        return Ok(resultado);
    }

    /// <summary>Retorna detalhe de um tutor pelo ID.</summary>
    [HttpGet("{id:guid}")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    [ProducesResponseType(typeof(TutorDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObterPorId(Guid id, CancellationToken ct)
    {
        var resultado = await tutorService.ObterPorIdAsync(id, ct);
        return Ok(resultado);
    }

    /// <summary>Cria um tutor pelo admin.</summary>
    [HttpPost]
    [Authorize(Roles = PerfilUsuario.Admin)]
    [ProducesResponseType(typeof(TutorDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> Criar([FromBody] CriarTutorAdminDto dto, CancellationToken ct)
    {
        var resultado = await tutorService.CriarPorAdminAsync(dto, UserId, ct);
        return CreatedAtAction(nameof(ObterPorId), new { id = resultado.TutorId }, resultado);
    }

    /// <summary>Remove (soft delete) um tutor.</summary>
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Remover(Guid id, CancellationToken ct)
    {
        await tutorService.RemoverAsync(id, UserId, ct);
        return NoContent();
    }

    /// <summary>Lista os pets de um tutor específico.</summary>
    [HttpGet("{tutorId:guid}/pets")]
    [Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
    [ProducesResponseType(typeof(PagedResultDto<PetDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListarPets(
        Guid tutorId,
        [FromQuery] PaginacaoRequestDto paginacao,
        CancellationToken ct)
    {
        var resultado = await petService.ListarPorTutorAsync(tutorId, paginacao, ct);
        return Ok(resultado);
    }

    /// <summary>Cria um pet para qualquer tutor (Admin).</summary>
    [HttpPost("{tutorId:guid}/pets")]
    [Authorize(Roles = PerfilUsuario.Admin)]
    [ProducesResponseType(typeof(PetDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CriarPetParaTutor(
        Guid tutorId, [FromBody] CriarPetDto dto, CancellationToken ct)
    {
        var resultado = await petService.CriarAsync(tutorId, dto, UserId, ct);
        return Created($"api/pets/{resultado.PetId}", resultado);
    }

    // ── Tutor (próprio perfil) ────────────────────────────────────────────────

    /// <summary>Retorna o perfil do Tutor autenticado (lazy create).</summary>
    [HttpGet("meu-perfil")]
    [Authorize(Roles = PerfilUsuario.Tutor)]
    [ProducesResponseType(typeof(TutorDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> MeuPerfil(CancellationToken ct)
    {
        var resultado = await tutorService.ObterOuCriarPorUsuarioIdAsync(UserId, ct);
        return Ok(resultado);
    }

    /// <summary>Atualiza o perfil do Tutor autenticado.</summary>
    [HttpPut("meu-perfil")]
    [Authorize(Roles = PerfilUsuario.Tutor)]
    [ProducesResponseType(typeof(TutorDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> AtualizarMeuPerfil(
        [FromBody] AtualizarTutorDto dto, CancellationToken ct)
    {
        var resultado = await tutorService.AtualizarMeuPerfilAsync(UserId, dto, ct);
        return Ok(resultado);
    }
}

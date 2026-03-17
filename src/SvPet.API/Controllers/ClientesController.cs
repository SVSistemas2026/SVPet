using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SvPet.Application.DTOs.Comum;
using SvPet.Application.DTOs.Tutores;
using SvPet.Application.Interfaces;
using SvPet.Domain.Enums;

namespace SvPet.API.Controllers;

[ApiController]
[Route("api/clientes")]
[Produces("application/json")]
[Authorize(Roles = $"{PerfilUsuario.Admin},{PerfilUsuario.Funcionario}")]
public class ClientesController(ITutorService tutorService) : ControllerBase
{
    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    /// <summary>Lista tutores com seus pets agrupados.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResultDto<ClienteComPetsDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar(
        [FromQuery] PaginacaoRequestDto paginacao, CancellationToken ct)
    {
        var resultado = await tutorService.ListarComPetsAsync(paginacao, ct);
        return Ok(resultado);
    }

    /// <summary>Cria um tutor e o primeiro pet em uma única operação.</summary>
    [HttpPost]
    [Authorize(Roles = PerfilUsuario.Admin)]
    [ProducesResponseType(typeof(TutorDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Criar([FromBody] CriarClienteDto dto, CancellationToken ct)
    {
        var resultado = await tutorService.CriarClienteComPetAsync(dto, UserId, ct);
        return Created($"api/tutores/{resultado.TutorId}", resultado);
    }
}

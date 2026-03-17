using SvPet.Application.DTOs.Comum;
using SvPet.Application.DTOs.Tutores;

namespace SvPet.Application.Interfaces;

public interface ITutorService
{
    Task<PagedResultDto<TutorResumoDto>> ListarAsync(PaginacaoRequestDto paginacao, CancellationToken ct = default);
    Task<PagedResultDto<ClienteComPetsDto>> ListarComPetsAsync(PaginacaoRequestDto paginacao, CancellationToken ct = default);
    Task<TutorDto> ObterPorIdAsync(Guid tutorId, CancellationToken ct = default);
    Task<TutorDto> CriarPorAdminAsync(CriarTutorAdminDto dto, string adminId, CancellationToken ct = default);
    Task<TutorDto> CriarClienteComPetAsync(CriarClienteDto dto, string adminId, CancellationToken ct = default);
    Task<TutorDto> ObterOuCriarPorUsuarioIdAsync(string usuarioId, CancellationToken ct = default);
    Task<TutorDto> AtualizarMeuPerfilAsync(string usuarioId, AtualizarTutorDto dto, CancellationToken ct = default);
    Task RemoverAsync(Guid tutorId, string adminUserId, CancellationToken ct = default);
}

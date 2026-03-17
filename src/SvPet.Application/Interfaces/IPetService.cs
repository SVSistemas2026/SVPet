using SvPet.Application.DTOs.Comum;
using SvPet.Application.DTOs.Pets;

namespace SvPet.Application.Interfaces;

public interface IPetService
{
    Task<PagedResultDto<PetDto>> ListarPorTutorAsync(Guid tutorId, PaginacaoRequestDto paginacao, CancellationToken ct = default);
    Task<PetDto> ObterPorIdAsync(Guid petId, string userId, bool isAdmin, CancellationToken ct = default);
    Task<PetDto> CriarAsync(Guid tutorId, CriarPetDto dto, string userId, CancellationToken ct = default);
    Task<PetDto> AtualizarAsync(Guid petId, AtualizarPetDto dto, string userId, bool isAdmin, CancellationToken ct = default);
    Task RemoverAsync(Guid petId, string userId, bool isAdmin, CancellationToken ct = default);
    Task<IEnumerable<HistoricoAtendimentoDto>> HistoricoAsync(Guid petId, string userId, bool isAdmin, CancellationToken ct = default);
}

using SvPet.Application.DTOs.Servicos;

namespace SvPet.Application.Interfaces;

public interface IServicoService
{
    Task<IEnumerable<ServicoDto>> ListarAsync(bool apenasAtivos = false, CancellationToken ct = default);
    Task<ServicoDto> ObterPorIdAsync(Guid id, CancellationToken ct = default);
    Task<ServicoDto> CriarAsync(CriarServicoDto dto, string userId, CancellationToken ct = default);
    Task<ServicoDto> AtualizarAsync(Guid id, AtualizarServicoDto dto, string userId, CancellationToken ct = default);
    Task RemoverAsync(Guid id, string userId, CancellationToken ct = default);
}

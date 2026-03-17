using SvPet.Application.DTOs.Blog;

namespace SvPet.Application.Interfaces;

public interface IPostService
{
    Task<IEnumerable<PostResumoDto>> ListarAsync(FiltroPostDto filtro, CancellationToken ct = default);
    Task<PostDto> ObterPorSlugAsync(string slug, bool apenasPublicado = true, CancellationToken ct = default);
    Task<PostDto> ObterPorIdAsync(Guid id, CancellationToken ct = default);
    Task<PostDto> CriarAsync(CriarPostDto dto, string autorId, string autorNome, CancellationToken ct = default);
    Task<PostDto> AtualizarAsync(Guid id, AtualizarPostDto dto, string userId, CancellationToken ct = default);
    Task PublicarAsync(Guid id, string userId, CancellationToken ct = default);
    Task DespublicarAsync(Guid id, string userId, CancellationToken ct = default);
    Task RemoverAsync(Guid id, string userId, CancellationToken ct = default);
}

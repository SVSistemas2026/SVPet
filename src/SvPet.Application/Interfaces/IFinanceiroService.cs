using SvPet.Application.DTOs.Financeiro;

namespace SvPet.Application.Interfaces;

public interface IFinanceiroService
{
    // Categorias
    Task<IEnumerable<CategoriaFinanceiraDto>> ListarCategoriasAsync(bool apenasAtivas = false, CancellationToken ct = default);
    Task<CategoriaFinanceiraDto> CriarCategoriaAsync(CriarCategoriaDto dto, string userId, CancellationToken ct = default);
    Task<CategoriaFinanceiraDto> AtualizarCategoriaAsync(Guid id, AtualizarCategoriaDto dto, string userId, CancellationToken ct = default);
    Task RemoverCategoriaAsync(Guid id, string userId, CancellationToken ct = default);

    // Lançamentos
    Task<IEnumerable<LancamentoDto>> ListarAsync(FiltroLancamentoDto filtro, CancellationToken ct = default);
    Task<LancamentoDto> ObterPorIdAsync(Guid id, CancellationToken ct = default);
    Task<LancamentoDto> CriarAsync(CriarLancamentoDto dto, string userId, CancellationToken ct = default);
    Task<LancamentoDto> AtualizarAsync(Guid id, AtualizarLancamentoDto dto, string userId, CancellationToken ct = default);
    Task RemoverAsync(Guid id, string userId, CancellationToken ct = default);

    // Receita automática ao concluir agendamento
    Task RegistrarReceitaAgendamentoAsync(Guid agendamentoId, string userId, CancellationToken ct = default);

    // Dashboard
    Task<ResumoFinanceiroDto> ObterResumoAsync(int mes, int ano, CancellationToken ct = default);
}

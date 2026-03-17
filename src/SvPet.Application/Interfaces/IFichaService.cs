using SvPet.Application.DTOs.Servicos;

namespace SvPet.Application.Interfaces;

public interface IFichaService
{
    Task<FichaAtendimentoDto?> ObterPorAgendamentoAsync(Guid agendamentoId, string userId, bool isAdmin, CancellationToken ct = default);
    Task<FichaAtendimentoDto> SalvarAsync(Guid agendamentoId, SalvarFichaDto dto, string userId, CancellationToken ct = default);
}

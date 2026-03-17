using SvPet.Application.DTOs.Relatorios;

namespace SvPet.Application.Interfaces;

public interface IRelatorioService
{
    Task<byte[]> GerarRelatorioAgendamentosAsync(
        FiltroRelatorioAgendamentosDto filtro, CancellationToken ct = default);

    Task<byte[]> GerarRelatorioFinanceiroAsync(
        FiltroRelatorioFinanceiroDto filtro, CancellationToken ct = default);

    Task<byte[]> GerarRelatorioAtendimentosPetAsync(
        Guid petId, CancellationToken ct = default);
}

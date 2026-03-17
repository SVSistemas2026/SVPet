using SvPet.Application.DTOs.Agenda;
using SvPet.Domain.Enums;

namespace SvPet.Application.Interfaces;

public interface IAgendaService
{
    // Configuração
    Task<ConfiguracaoAgendaDto> ObterConfiguracaoAsync(CancellationToken ct = default);
    Task<ConfiguracaoAgendaDto> SalvarConfiguracaoAsync(SalvarConfiguracaoAgendaDto dto, string userId, CancellationToken ct = default);

    // Bloqueios
    Task<IEnumerable<BloqueioAgendaDto>> ListarBloqueiosAsync(int mes, int ano, CancellationToken ct = default);
    Task<BloqueioAgendaDto> CriarBloqueioAsync(CriarBloqueioDto dto, string userId, CancellationToken ct = default);
    Task<BloqueioAgendaDto?> ObterBloqueioAsync(Guid id, CancellationToken ct = default);
    Task RemoverBloqueioAsync(Guid id, string userId, CancellationToken ct = default);

    // Slots — duração pode ser sobrescrita pelo serviço selecionado
    Task<IEnumerable<SlotDto>> ObterSlotsDisponiveisAsync(DateOnly data, Guid? servicoId = null, CancellationToken ct = default);

    // Agendamentos Recorrentes (Clubinho)
    Task<IEnumerable<AgendamentoRecorrenteDto>> ListarRecorrentesAsync(CancellationToken ct = default);
    Task<AgendamentoRecorrenteDto> ObterRecorrentePorIdAsync(Guid id, CancellationToken ct = default);
    Task<AgendamentoRecorrenteDto> CriarRecorrenteAsync(CriarAgendamentoRecorrenteDto dto, string userId, CancellationToken ct = default);
    Task<AgendamentoRecorrenteDto> AlterarAtivoRecorrenteAsync(Guid id, bool ativo, string userId, CancellationToken ct = default);
    Task RemoverRecorrenteAsync(Guid id, string userId, CancellationToken ct = default);

    // Agendamentos
    Task<IEnumerable<AgendamentoDto>> ListarAsync(FiltroAgendaDto filtro, CancellationToken ct = default);
    Task<IEnumerable<AgendamentoDto>> ListarMeusAsync(string userId, int? mes, int? ano, CancellationToken ct = default);
    Task<AgendamentoDto> ObterPorIdAsync(Guid id, string userId, bool isAdmin, CancellationToken ct = default);
    Task<AgendamentoDto> CriarAsync(CriarAgendamentoDto dto, string userId, CancellationToken ct = default);
    Task<AgendamentoDto> RemarcarAsync(Guid id, RemarcarAgendamentoDto dto, string userId, bool isAdmin, CancellationToken ct = default);
    Task<AgendamentoDto> CancelarAsync(Guid id, CancelarAgendamentoDto dto, string userId, bool isAdmin, CancellationToken ct = default);
    Task<AgendamentoDto> ConfirmarAsync(Guid id, string userId, CancellationToken ct = default);
    Task AlterarStatusAsync(Guid id, StatusAgendamento novoStatus, string userId, CancellationToken ct = default);
}

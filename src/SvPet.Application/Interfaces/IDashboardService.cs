using SvPet.Application.DTOs.Dashboard;

namespace SvPet.Application.Interfaces;

public interface IDashboardService
{
    Task<DashboardAdminDto> ObterAdminAsync(CancellationToken ct = default);
    Task<DashboardTutorDto> ObterTutorAsync(string tutorUsuarioId, CancellationToken ct = default);
}

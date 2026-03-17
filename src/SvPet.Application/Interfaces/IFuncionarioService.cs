using SvPet.Application.DTOs.Funcionarios;

namespace SvPet.Application.Interfaces;

public interface IFuncionarioService
{
    Task<IEnumerable<FuncionarioDto>> ListarAsync(CancellationToken ct = default);
    Task<FuncionarioDto> ObterPorIdAsync(Guid id, CancellationToken ct = default);
    Task<FuncionarioDto> CriarAsync(CriarFuncionarioDto dto, string adminId, CancellationToken ct = default);
    Task<FuncionarioDto> AtualizarAsync(Guid id, AtualizarFuncionarioDto dto, string adminId, CancellationToken ct = default);
    Task AtivarAsync(Guid id, string adminId, CancellationToken ct = default);
    Task DesativarAsync(Guid id, string adminId, CancellationToken ct = default);
    Task ResetarSenhaAsync(Guid id, ResetarSenhaDto dto, CancellationToken ct = default);
}

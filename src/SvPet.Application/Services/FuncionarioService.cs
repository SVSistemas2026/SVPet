using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Funcionarios;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;
using SvPet.Domain.Enums;

namespace SvPet.Application.Services;

public class FuncionarioService(
    IAppDbContext db,
    UserManager<ApplicationUser> userManager) : IFuncionarioService
{
    // ── Listagem ──────────────────────────────────────────────────────────────

    public async Task<IEnumerable<FuncionarioDto>> ListarAsync(CancellationToken ct = default)
    {
        return await db.Funcionarios
            .AsNoTracking()
            .Where(f => !f.IsDeleted)
            .Include(f => f.Usuario)
            .OrderBy(f => f.Usuario.Nome)
            .Select(f => Mapear(f))
            .ToListAsync(ct);
    }

    public async Task<FuncionarioDto> ObterPorIdAsync(Guid id, CancellationToken ct = default)
    {
        var f = await db.Funcionarios
            .AsNoTracking()
            .Include(f => f.Usuario)
            .FirstOrDefaultAsync(f => f.FuncionarioId == id && !f.IsDeleted, ct)
            ?? throw new NotFoundException("Funcionário não encontrado.");
        return Mapear(f);
    }

    // ── Criação ───────────────────────────────────────────────────────────────

    public async Task<FuncionarioDto> CriarAsync(
        CriarFuncionarioDto dto, string adminId, CancellationToken ct = default)
    {
        // Verifica e-mail duplicado
        if (await userManager.FindByEmailAsync(dto.Email) is not null)
            throw new ConflictException($"Já existe um usuário com o e-mail '{dto.Email}'.");

        var user = new ApplicationUser
        {
            Nome             = dto.Nome.Trim(),
            Email            = dto.Email.Trim().ToLower(),
            UserName         = dto.Email.Trim().ToLower(),
            EmailConfirmed   = true,
            CreatedAt        = DateTime.UtcNow,
            CreatedBy        = adminId
        };

        var resultado = await userManager.CreateAsync(user, dto.Senha);
        if (!resultado.Succeeded)
            throw new ValidationException(resultado.Errors.Select(e => e.Description));

        await userManager.AddToRoleAsync(user, PerfilUsuario.Funcionario);

        var funcionario = new Funcionario
        {
            FuncionarioId  = Guid.NewGuid(),
            UsuarioId      = user.Id,
            Cargo          = dto.Cargo?.Trim(),
            Especialidades = NormalizarEspecialidades(dto.Especialidades),
            Ativo          = true,
            CreatedAt      = DateTime.UtcNow,
            CreatedBy      = adminId
        };

        db.Funcionarios.Add(funcionario);
        await db.SaveChangesAsync(ct);

        funcionario.Usuario = user;
        return Mapear(funcionario);
    }

    // ── Atualização ───────────────────────────────────────────────────────────

    public async Task<FuncionarioDto> AtualizarAsync(
        Guid id, AtualizarFuncionarioDto dto, string adminId, CancellationToken ct = default)
    {
        var f = await db.Funcionarios
            .Include(f => f.Usuario)
            .FirstOrDefaultAsync(f => f.FuncionarioId == id && !f.IsDeleted, ct)
            ?? throw new NotFoundException("Funcionário não encontrado.");

        f.Cargo          = dto.Cargo?.Trim();
        f.Especialidades = NormalizarEspecialidades(dto.Especialidades);
        f.UpdatedAt      = DateTime.UtcNow;
        f.UpdatedBy      = adminId;

        // Atualiza nome no Identity
        f.Usuario.Nome      = dto.Nome.Trim();
        f.Usuario.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);
        return Mapear(f);
    }

    // ── Ativar / Desativar ────────────────────────────────────────────────────

    public async Task AtivarAsync(Guid id, string adminId, CancellationToken ct = default)
    {
        var f = await ObterEntidadeAsync(id, ct);
        if (f.Ativo) return;

        f.Ativo     = true;
        f.UpdatedAt = DateTime.UtcNow;
        f.UpdatedBy = adminId;

        // Remove lockout
        await userManager.SetLockoutEndDateAsync(f.Usuario, null);
        await userManager.SetLockoutEnabledAsync(f.Usuario, false);

        await db.SaveChangesAsync(ct);
    }

    public async Task DesativarAsync(Guid id, string adminId, CancellationToken ct = default)
    {
        var f = await ObterEntidadeAsync(id, ct);
        if (!f.Ativo) return;

        f.Ativo     = false;
        f.UpdatedAt = DateTime.UtcNow;
        f.UpdatedBy = adminId;

        // Bloqueia login via lockout
        await userManager.SetLockoutEnabledAsync(f.Usuario, true);
        await userManager.SetLockoutEndDateAsync(f.Usuario, DateTimeOffset.MaxValue);

        await db.SaveChangesAsync(ct);
    }

    // ── Reset de senha ────────────────────────────────────────────────────────

    public async Task ResetarSenhaAsync(Guid id, ResetarSenhaDto dto, CancellationToken ct = default)
    {
        var f = await ObterEntidadeAsync(id, ct);

        var token = await userManager.GeneratePasswordResetTokenAsync(f.Usuario);
        var resultado = await userManager.ResetPasswordAsync(f.Usuario, token, dto.NovaSenha);
        if (!resultado.Succeeded)
            throw new ValidationException(resultado.Errors.Select(e => e.Description));
    }

    // ── Privado ───────────────────────────────────────────────────────────────

    private async Task<Funcionario> ObterEntidadeAsync(Guid id, CancellationToken ct)
    {
        return await db.Funcionarios
            .Include(f => f.Usuario)
            .FirstOrDefaultAsync(f => f.FuncionarioId == id && !f.IsDeleted, ct)
            ?? throw new NotFoundException("Funcionário não encontrado.");
    }

    private static string? NormalizarEspecialidades(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;
        var partes = raw.Split(',', StringSplitOptions.RemoveEmptyEntries)
                        .Select(s => s.Trim())
                        .Where(s => s.Length > 0)
                        .Distinct();
        return string.Join(",", partes);
    }

    private static string[] ParseEspecialidades(string? raw) =>
        string.IsNullOrWhiteSpace(raw)
            ? []
            : raw.Split(',', StringSplitOptions.RemoveEmptyEntries);

    private static FuncionarioDto Mapear(Funcionario f) =>
        new(f.FuncionarioId, f.UsuarioId,
            f.Usuario.Nome, f.Usuario.Email ?? string.Empty,
            f.Cargo, ParseEspecialidades(f.Especialidades),
            f.Ativo, f.CreatedAt);
}

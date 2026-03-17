using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Comum;
using SvPet.Application.DTOs.Pets;
using SvPet.Application.DTOs.Tutores;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;
using SvPet.Domain.Enums;

namespace SvPet.Application.Services;

public class TutorService(
    IAppDbContext db,
    UserManager<ApplicationUser> userManager) : ITutorService
{
    public async Task<PagedResultDto<TutorResumoDto>> ListarAsync(
        PaginacaoRequestDto paginacao, CancellationToken ct = default)
    {
        var query = db.Tutores
            .AsNoTracking()
            .Where(t => !t.IsDeleted)
            .Include(t => t.Usuario);

        if (!string.IsNullOrWhiteSpace(paginacao.Busca))
        {
            var busca = paginacao.Busca.ToLower();
            query = (Microsoft.EntityFrameworkCore.Query.IIncludableQueryable<Tutor, ApplicationUser>)
                query.Where(t =>
                    t.Usuario.Nome.ToLower().Contains(busca) ||
                    t.Usuario.Email!.ToLower().Contains(busca));
        }

        var total = await query.CountAsync(ct);

        var items = await query
            .OrderBy(t => t.Usuario.Nome)
            .Skip(paginacao.Skip)
            .Take(paginacao.TamanhoPaginaLimitado)
            .Select(t => new TutorResumoDto(
                t.TutorId,
                t.Usuario.Nome,
                t.Usuario.Email!,
                t.Telefone,
                t.Cidade,
                t.Estado,
                t.Pets.Count(p => !p.IsDeleted),
                t.CreatedAt))
            .ToListAsync(ct);

        return new PagedResultDto<TutorResumoDto>(items, total, paginacao.Pagina, paginacao.TamanhoPaginaLimitado);
    }

    public async Task<PagedResultDto<ClienteComPetsDto>> ListarComPetsAsync(
        PaginacaoRequestDto paginacao, CancellationToken ct = default)
    {
        var query = db.Tutores
            .AsNoTracking()
            .Where(t => !t.IsDeleted)
            .Include(t => t.Usuario)
            .Include(t => t.Pets.Where(p => !p.IsDeleted));

        if (!string.IsNullOrWhiteSpace(paginacao.Busca))
        {
            var busca = paginacao.Busca.ToLower();
            query = (Microsoft.EntityFrameworkCore.Query.IIncludableQueryable<Tutor, ICollection<Pet>>)
                query.Where(t =>
                    t.Usuario.Nome.ToLower().Contains(busca) ||
                    t.Usuario.Email!.ToLower().Contains(busca) ||
                    t.Pets.Any(p => !p.IsDeleted && p.Nome.ToLower().Contains(busca)));
        }

        var total = await query.CountAsync(ct);

        var tutores = await query
            .OrderBy(t => t.Usuario.Nome)
            .Skip(paginacao.Skip)
            .Take(paginacao.TamanhoPaginaLimitado)
            .ToListAsync(ct);

        var items = tutores.Select(t => new ClienteComPetsDto(
            t.TutorId,
            t.Usuario.Nome,
            t.Usuario.Email!,
            t.Telefone,
            t.Cidade,
            t.Estado,
            t.Pets.Count(p => !p.IsDeleted),
            t.CreatedAt,
            t.Pets.Where(p => !p.IsDeleted)
                .OrderBy(p => p.Nome)
                .Select(p => new PetResumoClienteDto(
                    p.PetId,
                    p.Nome,
                    p.Especie,
                    p.Especie.ToString(),
                    p.Raca,
                    p.DataNascimento.HasValue
                        ? (int)((DateOnly.FromDateTime(DateTime.UtcNow).DayNumber - p.DataNascimento.Value.DayNumber) / 365.25)
                        : null,
                    p.Clubinho,
                    p.UltimaVacina,
                    p.UltimoVermifugo))
                .ToList()))
            .ToList();

        return new PagedResultDto<ClienteComPetsDto>(items, total, paginacao.Pagina, paginacao.TamanhoPaginaLimitado);
    }

    public async Task<TutorDto> ObterPorIdAsync(Guid tutorId, CancellationToken ct = default)
    {
        var tutor = await db.Tutores
            .AsNoTracking()
            .Include(t => t.Usuario)
            .Include(t => t.Pets.Where(p => !p.IsDeleted))
            .FirstOrDefaultAsync(t => t.TutorId == tutorId && !t.IsDeleted, ct)
            ?? throw new NotFoundException($"Tutor {tutorId} não encontrado.");

        return MapearDto(tutor);
    }

    public async Task<TutorDto> CriarPorAdminAsync(
        CriarTutorAdminDto dto, string adminId, CancellationToken ct = default)
    {
        if (await userManager.FindByEmailAsync(dto.Email) is not null)
            throw new ConflictException($"Já existe um usuário com o e-mail '{dto.Email}'.");

        var user = new ApplicationUser
        {
            Nome           = dto.Nome.Trim(),
            Email          = dto.Email.Trim().ToLower(),
            UserName       = dto.Email.Trim().ToLower(),
            EmailConfirmed = true,
            CreatedAt      = DateTime.UtcNow,
            CreatedBy      = adminId
        };

        var resultado = await userManager.CreateAsync(user, dto.Senha);
        if (!resultado.Succeeded)
            throw new ValidationException(resultado.Errors.Select(e => e.Description));

        await userManager.AddToRoleAsync(user, PerfilUsuario.Tutor);

        var tutor = new Tutor
        {
            TutorId   = Guid.NewGuid(),
            UsuarioId = user.Id,
            Telefone  = dto.Telefone?.Trim(),
            Cidade    = dto.Cidade?.Trim(),
            Estado    = dto.Estado?.Trim().ToUpper(),
            Usuario   = user,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = adminId
        };

        db.Tutores.Add(tutor);
        await db.SaveChangesAsync(ct);
        return MapearDto(tutor);
    }

    public async Task<TutorDto> CriarClienteComPetAsync(
        CriarClienteDto dto, string adminId, CancellationToken ct = default)
    {
        if (await userManager.FindByEmailAsync(dto.Email) is not null)
            throw new ConflictException($"Já existe um usuário com o e-mail '{dto.Email}'.");

        var user = new ApplicationUser
        {
            Nome           = dto.NomeTutor.Trim(),
            Email          = dto.Email.Trim().ToLower(),
            UserName       = dto.Email.Trim().ToLower(),
            EmailConfirmed = true,
            CreatedAt      = DateTime.UtcNow,
            CreatedBy      = adminId
        };

        var resultado = await userManager.CreateAsync(user, dto.Senha);
        if (!resultado.Succeeded)
            throw new ValidationException(resultado.Errors.Select(e => e.Description));

        await userManager.AddToRoleAsync(user, PerfilUsuario.Tutor);

        var tutor = new Tutor
        {
            TutorId   = Guid.NewGuid(),
            UsuarioId = user.Id,
            Telefone  = dto.Telefone?.Trim(),
            Cidade    = dto.Cidade?.Trim(),
            Estado    = dto.Estado?.Trim().ToUpper(),
            Usuario   = user,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = adminId
        };

        db.Tutores.Add(tutor);

        var pet = new Pet
        {
            PetId          = Guid.NewGuid(),
            TutorId        = tutor.TutorId,
            Nome           = dto.NomePet.Trim(),
            Especie        = dto.Especie,
            Raca           = dto.Raca?.Trim(),
            DataNascimento = dto.DataNascimento,
            Clubinho       = dto.Clubinho,
            UltimaVacina   = dto.UltimaVacina,
            UltimoVermifugo = dto.UltimoVermifugo,
            CreatedAt      = DateTime.UtcNow,
            CreatedBy      = adminId
        };

        db.Pets.Add(pet);
        await db.SaveChangesAsync(ct);
        return MapearDto(tutor);
    }

    public async Task<TutorDto> ObterOuCriarPorUsuarioIdAsync(
        string usuarioId, CancellationToken ct = default)
    {
        var tutor = await db.Tutores
            .Include(t => t.Usuario)
            .Include(t => t.Pets.Where(p => !p.IsDeleted))
            .FirstOrDefaultAsync(t => t.UsuarioId == usuarioId && !t.IsDeleted, ct);

        if (tutor is null)
        {
            var user = await userManager.FindByIdAsync(usuarioId)
                ?? throw new NotFoundException("Usuário não encontrado.");

            tutor = new Tutor
            {
                TutorId = Guid.NewGuid(),
                UsuarioId = usuarioId,
                Usuario = user,
                CreatedAt = DateTime.UtcNow,
                CreatedBy = usuarioId
            };

            db.Tutores.Add(tutor);
            await db.SaveChangesAsync(ct);
        }

        return MapearDto(tutor);
    }

    public async Task<TutorDto> AtualizarMeuPerfilAsync(
        string usuarioId, AtualizarTutorDto dto, CancellationToken ct = default)
    {
        var tutor = await db.Tutores
            .Include(t => t.Usuario)
            .Include(t => t.Pets.Where(p => !p.IsDeleted))
            .FirstOrDefaultAsync(t => t.UsuarioId == usuarioId && !t.IsDeleted, ct);

        if (tutor is null)
        {
            var user = await userManager.FindByIdAsync(usuarioId)
                ?? throw new NotFoundException("Usuário não encontrado.");

            tutor = new Tutor
            {
                TutorId = Guid.NewGuid(),
                UsuarioId = usuarioId,
                Usuario = user,
                CreatedAt = DateTime.UtcNow,
                CreatedBy = usuarioId
            };
            db.Tutores.Add(tutor);
        }

        tutor.Telefone = dto.Telefone;
        tutor.Cep = dto.Cep;
        tutor.Logradouro = dto.Logradouro;
        tutor.Numero = dto.Numero;
        tutor.Complemento = dto.Complemento;
        tutor.Bairro = dto.Bairro;
        tutor.Cidade = dto.Cidade;
        tutor.Estado = dto.Estado;
        tutor.UpdatedAt = DateTime.UtcNow;
        tutor.UpdatedBy = usuarioId;

        await db.SaveChangesAsync(ct);
        return MapearDto(tutor);
    }

    public async Task RemoverAsync(Guid tutorId, string adminUserId, CancellationToken ct = default)
    {
        var tutor = await db.Tutores
            .FirstOrDefaultAsync(t => t.TutorId == tutorId && !t.IsDeleted, ct)
            ?? throw new NotFoundException($"Tutor {tutorId} não encontrado.");

        tutor.IsDeleted = true;
        tutor.DeletedAt = DateTime.UtcNow;
        tutor.DeletedBy = adminUserId;
        tutor.UpdatedAt = DateTime.UtcNow;
        tutor.UpdatedBy = adminUserId;

        await db.SaveChangesAsync(ct);
    }

    private static TutorDto MapearDto(Tutor t) =>
        new(t.TutorId, t.UsuarioId, t.Usuario.Nome, t.Usuario.Email!,
            t.Telefone, t.Cep, t.Logradouro, t.Numero, t.Complemento,
            t.Bairro, t.Cidade, t.Estado,
            t.Pets.Count(p => !p.IsDeleted), t.CreatedAt);
}

using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Comum;
using SvPet.Application.DTOs.Pets;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;

namespace SvPet.Application.Services;

public class PetService(IAppDbContext db) : IPetService
{
    public async Task<PagedResultDto<PetDto>> ListarPorTutorAsync(
        Guid tutorId, PaginacaoRequestDto paginacao, CancellationToken ct = default)
    {
        var query = db.Pets
            .AsNoTracking()
            .Where(p => p.TutorId == tutorId && !p.IsDeleted);

        if (!string.IsNullOrWhiteSpace(paginacao.Busca))
        {
            var busca = paginacao.Busca.ToLower();
            query = query.Where(p => p.Nome.ToLower().Contains(busca));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderBy(p => p.Nome)
            .Skip(paginacao.Skip)
            .Take(paginacao.TamanhoPaginaLimitado)
            .Select(p => MapearDto(p))
            .ToListAsync(ct);

        return new PagedResultDto<PetDto>(items, total, paginacao.Pagina, paginacao.TamanhoPaginaLimitado);
    }

    public async Task<PetDto> ObterPorIdAsync(
        Guid petId, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var pet = await db.Pets
            .AsNoTracking()
            .Include(p => p.Tutor)
            .FirstOrDefaultAsync(p => p.PetId == petId && !p.IsDeleted, ct)
            ?? throw new NotFoundException($"Pet {petId} não encontrado.");

        if (!isAdmin && pet.Tutor.UsuarioId != userId)
            throw new ForbiddenException("Acesso negado a este pet.");

        return MapearDto(pet);
    }

    public async Task<PetDto> CriarAsync(
        Guid tutorId, CriarPetDto dto, string userId, CancellationToken ct = default)
    {
        var tutor = await db.Tutores
            .FirstOrDefaultAsync(t => t.TutorId == tutorId && !t.IsDeleted, ct)
            ?? throw new NotFoundException($"Tutor {tutorId} não encontrado.");

        var pet = new Pet
        {
            PetId = Guid.NewGuid(),
            TutorId = tutorId,
            Nome = dto.Nome,
            Especie = dto.Especie,
            Raca = dto.Raca,
            DataNascimento = dto.DataNascimento,
            Observacoes = dto.Observacoes,
            FotoUrl = dto.FotoUrl,
            Clubinho = dto.Clubinho,
            UltimaVacina = dto.UltimaVacina,
            UltimoVermifugo = dto.UltimoVermifugo,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = userId
        };

        db.Pets.Add(pet);
        await db.SaveChangesAsync(ct);

        pet.Tutor = tutor;
        return MapearDto(pet);
    }

    public async Task<PetDto> AtualizarAsync(
        Guid petId, AtualizarPetDto dto, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var pet = await db.Pets
            .Include(p => p.Tutor)
            .FirstOrDefaultAsync(p => p.PetId == petId && !p.IsDeleted, ct)
            ?? throw new NotFoundException($"Pet {petId} não encontrado.");

        if (!isAdmin && pet.Tutor.UsuarioId != userId)
            throw new ForbiddenException("Acesso negado a este pet.");

        pet.Nome = dto.Nome;
        pet.Especie = dto.Especie;
        pet.Raca = dto.Raca;
        pet.DataNascimento = dto.DataNascimento;
        pet.Observacoes = dto.Observacoes;
        pet.FotoUrl = dto.FotoUrl;
        pet.Clubinho = dto.Clubinho;
        pet.UltimaVacina = dto.UltimaVacina;
        pet.UltimoVermifugo = dto.UltimoVermifugo;
        pet.UpdatedAt = DateTime.UtcNow;
        pet.UpdatedBy = userId;

        await db.SaveChangesAsync(ct);
        return MapearDto(pet);
    }

    public async Task RemoverAsync(
        Guid petId, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var pet = await db.Pets
            .Include(p => p.Tutor)
            .FirstOrDefaultAsync(p => p.PetId == petId && !p.IsDeleted, ct)
            ?? throw new NotFoundException($"Pet {petId} não encontrado.");

        if (!isAdmin && pet.Tutor.UsuarioId != userId)
            throw new ForbiddenException("Acesso negado a este pet.");

        pet.IsDeleted = true;
        pet.DeletedAt = DateTime.UtcNow;
        pet.DeletedBy = userId;
        pet.UpdatedAt = DateTime.UtcNow;
        pet.UpdatedBy = userId;

        await db.SaveChangesAsync(ct);
    }

    public async Task<IEnumerable<HistoricoAtendimentoDto>> HistoricoAsync(
        Guid petId, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var pet = await db.Pets
            .AsNoTracking()
            .Include(p => p.Tutor)
            .FirstOrDefaultAsync(p => p.PetId == petId && !p.IsDeleted, ct)
            ?? throw new NotFoundException($"Pet {petId} não encontrado.");

        if (!isAdmin && pet.Tutor.UsuarioId != userId)
            throw new ForbiddenException("Acesso negado a este pet.");

        return await db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Servico)
            .Include(a => a.Ficha)
            .Where(a => a.PetId == petId && !a.IsDeleted)
            .OrderByDescending(a => a.DataHoraInicio)
            .Select(a => new HistoricoAtendimentoDto(
                a.AgendamentoId,
                a.DataHoraInicio,
                a.Servico != null ? a.Servico.Nome : null,
                a.PrecoFixado,
                a.Status,
                a.Ficha != null ? a.Ficha.ObservacoesAtendimento : null,
                a.Ficha != null ? a.Ficha.RecomendacoesTutor : null,
                a.Ficha != null ? a.Ficha.PesoKg : null,
                a.Observacoes
            ))
            .ToListAsync(ct);
    }

    private static PetDto MapearDto(Pet p)
    {
        int? idadeAnos = p.DataNascimento.HasValue
            ? (int)((DateOnly.FromDateTime(DateTime.UtcNow).DayNumber - p.DataNascimento.Value.DayNumber) / 365.25)
            : null;

        return new PetDto(
            p.PetId, p.TutorId, p.Nome, p.Especie,
            p.Especie.ToString(), p.Raca, p.DataNascimento,
            idadeAnos, p.Observacoes, p.FotoUrl,
            p.Clubinho, p.UltimaVacina, p.UltimoVermifugo,
            p.CreatedAt);
    }
}

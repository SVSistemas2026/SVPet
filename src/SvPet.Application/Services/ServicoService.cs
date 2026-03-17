using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Servicos;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;

namespace SvPet.Application.Services;

public class ServicoService(IAppDbContext db) : IServicoService
{
    public async Task<IEnumerable<ServicoDto>> ListarAsync(
        bool apenasAtivos = false, CancellationToken ct = default)
    {
        var query = db.Servicos.AsNoTracking().Where(s => !s.IsDeleted);
        if (apenasAtivos) query = query.Where(s => s.Ativo);

        return await query
            .OrderBy(s => s.Nome)
            .Select(s => Mapear(s))
            .ToListAsync(ct);
    }

    public async Task<ServicoDto> ObterPorIdAsync(Guid id, CancellationToken ct = default)
    {
        var s = await db.Servicos
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.ServicoId == id && !s.IsDeleted, ct)
            ?? throw new NotFoundException("Serviço não encontrado.");

        return Mapear(s);
    }

    public async Task<ServicoDto> CriarAsync(
        CriarServicoDto dto, string userId, CancellationToken ct = default)
    {
        var servico = new Servico
        {
            ServicoId = Guid.NewGuid(),
            Nome = dto.Nome,
            Descricao = dto.Descricao,
            Preco = dto.Preco,
            DuracaoMinutos = dto.DuracaoMinutos,
            Ativo = true,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = userId
        };

        db.Servicos.Add(servico);
        await db.SaveChangesAsync(ct);
        return Mapear(servico);
    }

    public async Task<ServicoDto> AtualizarAsync(
        Guid id, AtualizarServicoDto dto, string userId, CancellationToken ct = default)
    {
        var servico = await db.Servicos
            .FirstOrDefaultAsync(s => s.ServicoId == id && !s.IsDeleted, ct)
            ?? throw new NotFoundException("Serviço não encontrado.");

        servico.Nome = dto.Nome;
        servico.Descricao = dto.Descricao;
        servico.Preco = dto.Preco;
        servico.DuracaoMinutos = dto.DuracaoMinutos;
        servico.Ativo = dto.Ativo;
        servico.UpdatedAt = DateTime.UtcNow;
        servico.UpdatedBy = userId;

        await db.SaveChangesAsync(ct);
        return Mapear(servico);
    }

    public async Task RemoverAsync(Guid id, string userId, CancellationToken ct = default)
    {
        var servico = await db.Servicos
            .FirstOrDefaultAsync(s => s.ServicoId == id && !s.IsDeleted, ct)
            ?? throw new NotFoundException("Serviço não encontrado.");

        servico.IsDeleted = true;
        servico.DeletedAt = DateTime.UtcNow;
        servico.DeletedBy = userId;
        await db.SaveChangesAsync(ct);
    }

    private static ServicoDto Mapear(Servico s) =>
        new(s.ServicoId, s.Nome, s.Descricao, s.Preco, s.DuracaoMinutos, s.Ativo);
}

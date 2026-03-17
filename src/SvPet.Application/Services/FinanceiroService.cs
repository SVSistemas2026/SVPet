using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Financeiro;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;
using SvPet.Domain.Enums;

namespace SvPet.Application.Services;

public class FinanceiroService(IAppDbContext db) : IFinanceiroService
{
    private static readonly Dictionary<TipoLancamento, string> TipoLabels = new()
    {
        [TipoLancamento.Receita] = "Receita",
        [TipoLancamento.Despesa] = "Despesa"
    };

    // ── Categorias ────────────────────────────────────────────────────────────

    public async Task<IEnumerable<CategoriaFinanceiraDto>> ListarCategoriasAsync(
        bool apenasAtivas = false, CancellationToken ct = default)
    {
        var query = db.CategoriasFinanceiras.AsNoTracking().Where(c => !c.IsDeleted);
        if (apenasAtivas) query = query.Where(c => c.Ativo);

        return await query
            .OrderBy(c => c.Tipo).ThenBy(c => c.Nome)
            .Select(c => new CategoriaFinanceiraDto(c.CategoriaId, c.Nome, c.Tipo, TipoLabels[c.Tipo], c.Ativo))
            .ToListAsync(ct);
    }

    public async Task<CategoriaFinanceiraDto> CriarCategoriaAsync(
        CriarCategoriaDto dto, string userId, CancellationToken ct = default)
    {
        var cat = new CategoriaFinanceira
        {
            CategoriaId = Guid.NewGuid(),
            Nome = dto.Nome,
            Tipo = dto.Tipo,
            Ativo = true,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = userId
        };
        db.CategoriasFinanceiras.Add(cat);
        await db.SaveChangesAsync(ct);
        return new CategoriaFinanceiraDto(cat.CategoriaId, cat.Nome, cat.Tipo, TipoLabels[cat.Tipo], cat.Ativo);
    }

    public async Task<CategoriaFinanceiraDto> AtualizarCategoriaAsync(
        Guid id, AtualizarCategoriaDto dto, string userId, CancellationToken ct = default)
    {
        var cat = await db.CategoriasFinanceiras
            .FirstOrDefaultAsync(c => c.CategoriaId == id && !c.IsDeleted, ct)
            ?? throw new NotFoundException("Categoria não encontrada.");

        cat.Nome = dto.Nome;
        cat.Tipo = dto.Tipo;
        cat.Ativo = dto.Ativo;
        cat.UpdatedAt = DateTime.UtcNow;
        cat.UpdatedBy = userId;
        await db.SaveChangesAsync(ct);
        return new CategoriaFinanceiraDto(cat.CategoriaId, cat.Nome, cat.Tipo, TipoLabels[cat.Tipo], cat.Ativo);
    }

    public async Task RemoverCategoriaAsync(Guid id, string userId, CancellationToken ct = default)
    {
        var cat = await db.CategoriasFinanceiras
            .FirstOrDefaultAsync(c => c.CategoriaId == id && !c.IsDeleted, ct)
            ?? throw new NotFoundException("Categoria não encontrada.");

        var temLancamentos = await db.LancamentosFinanceiros
            .AnyAsync(l => l.CategoriaId == id && !l.IsDeleted, ct);
        if (temLancamentos)
            throw new ConflictException("Categoria possui lançamentos vinculados e não pode ser removida.");

        cat.IsDeleted = true;
        cat.DeletedAt = DateTime.UtcNow;
        cat.DeletedBy = userId;
        await db.SaveChangesAsync(ct);
    }

    // ── Lançamentos ───────────────────────────────────────────────────────────

    public async Task<IEnumerable<LancamentoDto>> ListarAsync(
        FiltroLancamentoDto filtro, CancellationToken ct = default)
    {
        var query = db.LancamentosFinanceiros
            .AsNoTracking()
            .Include(l => l.Categoria)
            .Where(l => !l.IsDeleted);

        if (filtro.Mes.HasValue && filtro.Ano.HasValue)
        {
            var inicio = new DateOnly(filtro.Ano.Value, filtro.Mes.Value, 1);
            var fim = inicio.AddMonths(1).AddDays(-1);
            query = query.Where(l => l.DataLancamento >= inicio && l.DataLancamento <= fim);
        }
        if (filtro.Tipo.HasValue)
            query = query.Where(l => l.Tipo == filtro.Tipo.Value);
        if (filtro.CategoriaId.HasValue)
            query = query.Where(l => l.CategoriaId == filtro.CategoriaId.Value);

        return await query
            .OrderByDescending(l => l.DataLancamento)
            .Select(l => Mapear(l))
            .ToListAsync(ct);
    }

    public async Task<LancamentoDto> ObterPorIdAsync(Guid id, CancellationToken ct = default)
    {
        var l = await db.LancamentosFinanceiros
            .AsNoTracking()
            .Include(l => l.Categoria)
            .FirstOrDefaultAsync(l => l.LancamentoId == id && !l.IsDeleted, ct)
            ?? throw new NotFoundException("Lançamento não encontrado.");
        return Mapear(l);
    }

    public async Task<LancamentoDto> CriarAsync(
        CriarLancamentoDto dto, string userId, CancellationToken ct = default)
    {
        var cat = await db.CategoriasFinanceiras
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.CategoriaId == dto.CategoriaId && !c.IsDeleted && c.Ativo, ct)
            ?? throw new NotFoundException("Categoria não encontrada ou inativa.");

        if (cat.Tipo != dto.Tipo)
            throw new ValidationException([$"A categoria '{cat.Nome}' é do tipo {TipoLabels[cat.Tipo]}, não {TipoLabels[dto.Tipo]}."]);

        var lancamento = new LancamentoFinanceiro
        {
            LancamentoId = Guid.NewGuid(),
            Tipo = dto.Tipo,
            Descricao = dto.Descricao,
            Valor = dto.Valor,
            DataLancamento = dto.DataLancamento,
            CategoriaId = dto.CategoriaId,
            AgendamentoId = dto.AgendamentoId,
            Observacoes = dto.Observacoes,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = userId
        };

        db.LancamentosFinanceiros.Add(lancamento);
        await db.SaveChangesAsync(ct);

        lancamento.Categoria = cat;
        return Mapear(lancamento);
    }

    public async Task<LancamentoDto> AtualizarAsync(
        Guid id, AtualizarLancamentoDto dto, string userId, CancellationToken ct = default)
    {
        var l = await db.LancamentosFinanceiros
            .Include(l => l.Categoria)
            .FirstOrDefaultAsync(l => l.LancamentoId == id && !l.IsDeleted, ct)
            ?? throw new NotFoundException("Lançamento não encontrado.");

        if (l.AgendamentoId.HasValue)
            throw new ForbiddenException("Lançamentos gerados automaticamente por agendamento não podem ser editados.");

        var cat = await db.CategoriasFinanceiras
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.CategoriaId == dto.CategoriaId && !c.IsDeleted, ct)
            ?? throw new NotFoundException("Categoria não encontrada.");

        l.Descricao = dto.Descricao;
        l.Valor = dto.Valor;
        l.DataLancamento = dto.DataLancamento;
        l.CategoriaId = dto.CategoriaId;
        l.Observacoes = dto.Observacoes;
        l.UpdatedAt = DateTime.UtcNow;
        l.UpdatedBy = userId;

        await db.SaveChangesAsync(ct);
        l.Categoria = cat;
        return Mapear(l);
    }

    public async Task RemoverAsync(Guid id, string userId, CancellationToken ct = default)
    {
        var l = await db.LancamentosFinanceiros
            .FirstOrDefaultAsync(l => l.LancamentoId == id && !l.IsDeleted, ct)
            ?? throw new NotFoundException("Lançamento não encontrado.");

        if (l.AgendamentoId.HasValue)
            throw new ForbiddenException("Lançamentos gerados por agendamento não podem ser removidos manualmente.");

        l.IsDeleted = true;
        l.DeletedAt = DateTime.UtcNow;
        l.DeletedBy = userId;
        await db.SaveChangesAsync(ct);
    }

    // ── Receita automática ────────────────────────────────────────────────────

    public async Task RegistrarReceitaAgendamentoAsync(
        Guid agendamentoId, string userId, CancellationToken ct = default)
    {
        // Idempotente: não cria se já existir
        var jaExiste = await db.LancamentosFinanceiros
            .AnyAsync(l => l.AgendamentoId == agendamentoId && !l.IsDeleted, ct);
        if (jaExiste) return;

        var ag = await db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Servico)
            .Include(a => a.Pet)
            .FirstOrDefaultAsync(a => a.AgendamentoId == agendamentoId, ct);

        if (ag is null || !ag.PrecoFixado.HasValue || ag.PrecoFixado.Value <= 0) return;

        // Busca categoria padrão "Serviços" do tipo Receita
        var categoria = await db.CategoriasFinanceiras
            .AsNoTracking()
            .FirstOrDefaultAsync(c => !c.IsDeleted && c.Ativo && c.Tipo == TipoLancamento.Receita, ct);

        if (categoria is null) return; // sem categoria configurada, não cria

        var descricao = ag.Servico is not null
            ? $"{ag.Servico.Nome} — {ag.Pet?.Nome}"
            : $"Agendamento — {ag.Pet?.Nome}";

        db.LancamentosFinanceiros.Add(new LancamentoFinanceiro
        {
            LancamentoId = Guid.NewGuid(),
            Tipo = TipoLancamento.Receita,
            Descricao = descricao,
            Valor = ag.PrecoFixado.Value,
            DataLancamento = DateOnly.FromDateTime(DateTime.UtcNow),
            CategoriaId = categoria.CategoriaId,
            AgendamentoId = agendamentoId,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = userId
        });

        await db.SaveChangesAsync(ct);
    }

    // ── Dashboard ─────────────────────────────────────────────────────────────

    public async Task<ResumoFinanceiroDto> ObterResumoAsync(
        int mes, int ano, CancellationToken ct = default)
    {
        var inicio = new DateOnly(ano, mes, 1);
        var fim = inicio.AddMonths(1).AddDays(-1);

        var lancamentos = await db.LancamentosFinanceiros
            .AsNoTracking()
            .Include(l => l.Categoria)
            .Where(l => !l.IsDeleted && l.DataLancamento >= inicio && l.DataLancamento <= fim)
            .ToListAsync(ct);

        var totalReceitas = lancamentos.Where(l => l.Tipo == TipoLancamento.Receita).Sum(l => l.Valor);
        var totalDespesas = lancamentos.Where(l => l.Tipo == TipoLancamento.Despesa).Sum(l => l.Valor);

        var porCategoria = lancamentos
            .GroupBy(l => new { l.Categoria.Nome, l.Tipo })
            .Select(g => new ResumoCategoria(g.Key.Nome, g.Key.Tipo, g.Sum(l => l.Valor)))
            .OrderByDescending(r => r.Total)
            .ToList();

        return new ResumoFinanceiroDto(mes, ano, totalReceitas, totalDespesas,
            totalReceitas - totalDespesas, porCategoria);
    }

    // ── Privado ───────────────────────────────────────────────────────────────

    private static LancamentoDto Mapear(LancamentoFinanceiro l) =>
        new(l.LancamentoId, l.Tipo, TipoLabels[l.Tipo],
            l.Descricao, l.Valor, l.DataLancamento,
            l.CategoriaId, l.Categoria?.Nome ?? string.Empty,
            l.AgendamentoId, l.Observacoes, l.CreatedAt);
}

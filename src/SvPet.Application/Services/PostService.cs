using System.Text;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Blog;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;

namespace SvPet.Application.Services;

public class PostService(IAppDbContext db) : IPostService
{
    // ── Listagem ──────────────────────────────────────────────────────────────

    public async Task<IEnumerable<PostResumoDto>> ListarAsync(
        FiltroPostDto filtro, CancellationToken ct = default)
    {
        var query = db.Posts.AsNoTracking().Where(p => !p.IsDeleted);

        if (filtro.ApenasPublicados == true)
            query = query.Where(p => p.Publicado);

        if (!string.IsNullOrWhiteSpace(filtro.Busca))
        {
            var busca = filtro.Busca.Trim().ToLower();
            query = query.Where(p => p.Titulo.ToLower().Contains(busca)
                                  || p.Resumo.ToLower().Contains(busca));
        }

        if (!string.IsNullOrWhiteSpace(filtro.Tag))
        {
            var tag = filtro.Tag.Trim().ToLower();
            query = query.Where(p => p.Tags != null && p.Tags.ToLower().Contains(tag));
        }

        return await query
            .OrderByDescending(p => p.PublicadoEm ?? p.CreatedAt)
            .Select(p => MapearResumo(p))
            .ToListAsync(ct);
    }

    // ── Detalhe ───────────────────────────────────────────────────────────────

    public async Task<PostDto> ObterPorSlugAsync(
        string slug, bool apenasPublicado = true, CancellationToken ct = default)
    {
        var query = db.Posts.AsNoTracking().Where(p => !p.IsDeleted && p.Slug == slug);
        if (apenasPublicado) query = query.Where(p => p.Publicado);

        var post = await query.FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Post não encontrado.");
        return Mapear(post);
    }

    public async Task<PostDto> ObterPorIdAsync(Guid id, CancellationToken ct = default)
    {
        var post = await db.Posts.AsNoTracking()
            .FirstOrDefaultAsync(p => p.PostId == id && !p.IsDeleted, ct)
            ?? throw new NotFoundException("Post não encontrado.");
        return Mapear(post);
    }

    // ── Criação ───────────────────────────────────────────────────────────────

    public async Task<PostDto> CriarAsync(
        CriarPostDto dto, string autorId, string autorNome, CancellationToken ct = default)
    {
        var slug = await GerarSlugUnicoAsync(dto.Titulo, null, ct);

        var post = new Post
        {
            PostId    = Guid.NewGuid(),
            Titulo    = dto.Titulo.Trim(),
            Slug      = slug,
            Resumo    = dto.Resumo.Trim(),
            Conteudo  = dto.Conteudo,
            FotoUrl   = dto.FotoUrl?.Trim(),
            Tags      = NormalizarTags(dto.Tags),
            Publicado = dto.Publicado,
            PublicadoEm = dto.Publicado ? DateTime.UtcNow : null,
            AutorId   = autorId,
            AutorNome = autorNome,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = autorId
        };

        db.Posts.Add(post);
        await db.SaveChangesAsync(ct);
        return Mapear(post);
    }

    // ── Atualização ───────────────────────────────────────────────────────────

    public async Task<PostDto> AtualizarAsync(
        Guid id, AtualizarPostDto dto, string userId, CancellationToken ct = default)
    {
        var post = await db.Posts
            .FirstOrDefaultAsync(p => p.PostId == id && !p.IsDeleted, ct)
            ?? throw new NotFoundException("Post não encontrado.");

        var slug = await GerarSlugUnicoAsync(dto.Titulo, id, ct);

        post.Titulo   = dto.Titulo.Trim();
        post.Slug     = slug;
        post.Resumo   = dto.Resumo.Trim();
        post.Conteudo = dto.Conteudo;
        post.FotoUrl  = dto.FotoUrl?.Trim();
        post.Tags     = NormalizarTags(dto.Tags);

        // Publicação
        if (dto.Publicado && !post.Publicado)
            post.PublicadoEm = DateTime.UtcNow;
        else if (!dto.Publicado)
            post.PublicadoEm = null;

        post.Publicado = dto.Publicado;
        post.UpdatedAt = DateTime.UtcNow;
        post.UpdatedBy = userId;

        await db.SaveChangesAsync(ct);
        return Mapear(post);
    }

    // ── Publicar / Despublicar ────────────────────────────────────────────────

    public async Task PublicarAsync(Guid id, string userId, CancellationToken ct = default)
    {
        var post = await db.Posts
            .FirstOrDefaultAsync(p => p.PostId == id && !p.IsDeleted, ct)
            ?? throw new NotFoundException("Post não encontrado.");

        if (post.Publicado) return;
        post.Publicado   = true;
        post.PublicadoEm = DateTime.UtcNow;
        post.UpdatedAt   = DateTime.UtcNow;
        post.UpdatedBy   = userId;
        await db.SaveChangesAsync(ct);
    }

    public async Task DespublicarAsync(Guid id, string userId, CancellationToken ct = default)
    {
        var post = await db.Posts
            .FirstOrDefaultAsync(p => p.PostId == id && !p.IsDeleted, ct)
            ?? throw new NotFoundException("Post não encontrado.");

        if (!post.Publicado) return;
        post.Publicado   = false;
        post.PublicadoEm = null;
        post.UpdatedAt   = DateTime.UtcNow;
        post.UpdatedBy   = userId;
        await db.SaveChangesAsync(ct);
    }

    // ── Remoção ───────────────────────────────────────────────────────────────

    public async Task RemoverAsync(Guid id, string userId, CancellationToken ct = default)
    {
        var post = await db.Posts
            .FirstOrDefaultAsync(p => p.PostId == id && !p.IsDeleted, ct)
            ?? throw new NotFoundException("Post não encontrado.");

        post.IsDeleted = true;
        post.DeletedAt = DateTime.UtcNow;
        post.DeletedBy = userId;
        await db.SaveChangesAsync(ct);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private async Task<string> GerarSlugUnicoAsync(
        string titulo, Guid? postIdAtual, CancellationToken ct)
    {
        var slugBase = Slugify(titulo);
        var slug     = slugBase;
        var contador = 1;

        while (await db.Posts.AnyAsync(
            p => p.Slug == slug && !p.IsDeleted && p.PostId != postIdAtual, ct))
        {
            slug = $"{slugBase}-{contador++}";
        }

        return slug;
    }

    private static string Slugify(string texto)
    {
        // Normaliza para remover acentos
        var normalizado = texto.Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder();
        foreach (var c in normalizado)
        {
            var categoria = System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c);
            if (categoria != System.Globalization.UnicodeCategory.NonSpacingMark)
                sb.Append(c);
        }
        var semAcento = sb.ToString().Normalize(NormalizationForm.FormC);

        return Regex.Replace(
            Regex.Replace(semAcento.ToLower().Trim(), @"[^a-z0-9\s-]", ""),
            @"[\s-]+", "-")
            .Trim('-');
    }

    private static string? NormalizarTags(string? tags)
    {
        if (string.IsNullOrWhiteSpace(tags)) return null;
        // Normaliza: minúsculas, sem espaços extras entre vírgulas
        var partes = tags.Split(',', StringSplitOptions.RemoveEmptyEntries)
                         .Select(t => t.Trim().ToLower())
                         .Where(t => t.Length > 0)
                         .Distinct();
        return string.Join(",", partes);
    }

    private static string[] ParseTags(string? tags) =>
        string.IsNullOrWhiteSpace(tags)
            ? []
            : tags.Split(',', StringSplitOptions.RemoveEmptyEntries);

    private static PostResumoDto MapearResumo(Post p) =>
        new(p.PostId, p.Titulo, p.Slug, p.Resumo, p.FotoUrl,
            ParseTags(p.Tags), p.Publicado, p.PublicadoEm, p.AutorNome, p.CreatedAt);

    private static PostDto Mapear(Post p) =>
        new(p.PostId, p.Titulo, p.Slug, p.Resumo, p.Conteudo, p.FotoUrl,
            ParseTags(p.Tags), p.Publicado, p.PublicadoEm,
            p.AutorId, p.AutorNome, p.CreatedAt, p.UpdatedAt);
}

namespace SvPet.Application.DTOs.Blog;

public record PostResumoDto(
    Guid PostId,
    string Titulo,
    string Slug,
    string Resumo,
    string? FotoUrl,
    string[]? Tags,
    bool Publicado,
    DateTime? PublicadoEm,
    string AutorNome,
    DateTime CreatedAt
);

public record PostDto(
    Guid PostId,
    string Titulo,
    string Slug,
    string Resumo,
    string Conteudo,
    string? FotoUrl,
    string[]? Tags,
    bool Publicado,
    DateTime? PublicadoEm,
    string AutorId,
    string AutorNome,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public record CriarPostDto(
    string Titulo,
    string Resumo,
    string Conteudo,
    string? FotoUrl,
    string? Tags,
    bool Publicado
);

public record AtualizarPostDto(
    string Titulo,
    string Resumo,
    string Conteudo,
    string? FotoUrl,
    string? Tags,
    bool Publicado
);

public record FiltroPostDto(
    string? Busca = null,
    string? Tag = null,
    bool? ApenasPublicados = null
);

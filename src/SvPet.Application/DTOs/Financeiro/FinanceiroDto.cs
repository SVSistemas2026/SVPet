using SvPet.Domain.Enums;

namespace SvPet.Application.DTOs.Financeiro;

public record CategoriaFinanceiraDto(
    Guid CategoriaId,
    string Nome,
    TipoLancamento Tipo,
    string TipoLabel,
    bool Ativo
);

public record CriarCategoriaDto(
    string Nome,
    TipoLancamento Tipo
);

public record AtualizarCategoriaDto(
    string Nome,
    TipoLancamento Tipo,
    bool Ativo
);

public record LancamentoDto(
    Guid LancamentoId,
    TipoLancamento Tipo,
    string TipoLabel,
    string Descricao,
    decimal Valor,
    DateOnly DataLancamento,
    Guid CategoriaId,
    string CategoriaNome,
    Guid? AgendamentoId,
    string? Observacoes,
    DateTime CreatedAt
);

public record CriarLancamentoDto(
    TipoLancamento Tipo,
    string Descricao,
    decimal Valor,
    DateOnly DataLancamento,
    Guid CategoriaId,
    Guid? AgendamentoId,
    string? Observacoes
);

public record AtualizarLancamentoDto(
    string Descricao,
    decimal Valor,
    DateOnly DataLancamento,
    Guid CategoriaId,
    string? Observacoes
);

public record FiltroLancamentoDto(
    int? Mes,
    int? Ano,
    TipoLancamento? Tipo,
    Guid? CategoriaId
);

// Dashboard

public record ResumoFinanceiroDto(
    int Mes,
    int Ano,
    decimal TotalReceitas,
    decimal TotalDespesas,
    decimal Saldo,
    IEnumerable<ResumoCategoria> PorCategoria
);

public record ResumoCategoria(
    string CategoriaNome,
    TipoLancamento Tipo,
    decimal Total
);

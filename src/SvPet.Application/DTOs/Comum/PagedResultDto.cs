namespace SvPet.Application.DTOs.Comum;

public record PagedResultDto<T>(
    IEnumerable<T> Items,
    int Total,
    int Pagina,
    int TamanhoPagina
)
{
    public int TotalPaginas => (int)Math.Ceiling((double)Total / TamanhoPagina);
}

public record PaginacaoRequestDto(
    int Pagina = 1,
    int TamanhoPagina = 10,
    string? Busca = null
)
{
    public int TamanhoPaginaLimitado => Math.Min(TamanhoPagina, 50);
    public int Skip => (Pagina - 1) * TamanhoPaginaLimitado;
}

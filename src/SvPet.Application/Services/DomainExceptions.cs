namespace SvPet.Application.Services;

// Exceções de domínio centralizadas — utilizadas por todos os módulos
// ExceptionMiddleware (API) mapeia para os HTTP status codes correspondentes

public class ConflictException(string message) : Exception(message);
public class UnauthorizedException(string message) : Exception(message);
public class NotFoundException(string message) : Exception(message);
public class ForbiddenException(string message) : Exception(message);

public class ValidationException(IEnumerable<string> errors)
    : Exception(string.Join("; ", errors))
{
    public IEnumerable<string> Errors { get; } = errors;
}

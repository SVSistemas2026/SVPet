using Microsoft.AspNetCore.Mvc;
using SvPet.Application.Services;

namespace SvPet.API.Middlewares;

public class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Exceção não tratada. Path: {Path}", context.Request.Path);
            await EscreverRespostaAsync(context, ex);
        }
    }

    private static async Task EscreverRespostaAsync(HttpContext context, Exception ex)
    {
        var correlationId = context.Items["X-Correlation-ID"]?.ToString();

        var (status, title, erros) = ex switch
        {
            ValidationException ve  => (400, "Erro de validação.", ve.Errors),
            ConflictException       => (409, ex.Message, Enumerable.Empty<string>()),
            UnauthorizedException   => (401, ex.Message, Enumerable.Empty<string>()),
            ForbiddenException      => (403, ex.Message, Enumerable.Empty<string>()),
            NotFoundException       => (404, ex.Message, Enumerable.Empty<string>()),
            _                       => (500, "Ocorreu um erro interno.", Enumerable.Empty<string>())
        };

        context.Response.ContentType = "application/problem+json";
        context.Response.StatusCode = status;

        var errosList = erros.ToList();
        var problem = new ProblemDetails
        {
            Status   = status,
            Title    = title,
            Detail   = errosList.Any() ? string.Join(" | ", errosList) : null,
            Instance = context.Request.Path
        };

        if (errosList.Any())
            problem.Extensions["erros"] = errosList;

        if (correlationId is not null)
            problem.Extensions["correlationId"] = correlationId;

        await context.Response.WriteAsJsonAsync(problem);
    }
}

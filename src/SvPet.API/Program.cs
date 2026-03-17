using FluentValidation;
using FluentValidation.AspNetCore;
using Hangfire;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using Serilog;
using SvPet.API.Middlewares;
using SvPet.Application;
using SvPet.Infrastructure;
using SvPet.Infrastructure.Data;
using SvPet.Infrastructure.Data.Seed;
using SvPet.Infrastructure.Jobs;

// ── Serilog bootstrap ─────────────────────────────────────────────────────────
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    var builder = WebApplication.CreateBuilder(args);

    builder.Host.UseSerilog((ctx, cfg) =>
        cfg.ReadFrom.Configuration(ctx.Configuration)
           .Enrich.FromLogContext()
           .Enrich.WithProperty("Application", "SvPet.API")
           .WriteTo.Console(
               outputTemplate: "[{Timestamp:HH:mm:ss} {Level:u3}] {CorrelationId} {Message:lj}{NewLine}{Exception}"));

    // ── Camadas ───────────────────────────────────────────────────────────────
    builder.Services.AddApplication();
    builder.Services.AddInfrastructure(builder.Configuration);

    // ── Controllers + FluentValidation ────────────────────────────────────────
    builder.Services.AddControllers()
        .ConfigureApiBehaviorOptions(opt =>
        {
            // Desativa 400 automático do ModelState para usar nosso middleware
            opt.SuppressModelStateInvalidFilter = true;
        });

    builder.Services.AddFluentValidationAutoValidation();
    builder.Services.AddValidatorsFromAssemblyContaining<Program>();

    // ── ProblemDetails ────────────────────────────────────────────────────────
    builder.Services.AddProblemDetails();

    // ── CORS ──────────────────────────────────────────────────────────────────
    var frontOrigin = builder.Configuration["Cors:FrontOrigin"] ?? "http://localhost:4200";
    builder.Services.AddCors(opt =>
        opt.AddPolicy("FrontEnd", policy =>
            policy.WithOrigins(frontOrigin)
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials()));

    // ── Swagger ───────────────────────────────────────────────────────────────
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen(opt =>
    {
        opt.SwaggerDoc("v1", new OpenApiInfo
        {
            Title = "SvPet API",
            Version = "v1",
            Description = "Sistema de Gestão para PetShop"
        });

        opt.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = SecuritySchemeType.ApiKey,
            Scheme = "Bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description = "Informe: Bearer {seu_token}"
        });

        opt.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                        { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
                },
                Array.Empty<string>()
            }
        });
    });

    // ── HealthChecks ──────────────────────────────────────────────────────────
    builder.Services.AddHealthChecks()
        .AddMySql(
            builder.Configuration.GetConnectionString("DefaultConnection")!,
            name: "mysql",
            tags: ["db", "infra"]);

    // ═════════════════════════════════════════════════════════════════════════
    var app = builder.Build();

    // ── Migrations + Seed ─────────────────────────────────────────────────────
    await using (var scope = app.Services.CreateAsyncScope())
    {
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.MigrateAsync();
    }
    await DatabaseSeeder.SeedAsync(app.Services);

    // ── Middlewares ───────────────────────────────────────────────────────────
    app.UseMiddleware<CorrelationIdMiddleware>();
    app.UseMiddleware<ExceptionMiddleware>();

    app.UseSerilogRequestLogging(opt =>
    {
        opt.EnrichDiagnosticContext = (diag, ctx) =>
        {
            diag.Set("CorrelationId", ctx.Items["X-Correlation-ID"]);
        };
    });

    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "SvPet API v1");
        c.RoutePrefix = string.Empty; // Swagger na raiz "/"
    });

    app.UseCors("FrontEnd");
    app.UseAuthentication();
    app.UseAuthorization();

    // Hangfire Dashboard (apenas Admin em produção)
    app.UseHangfireDashboard("/hangfire", new DashboardOptions
    {
        Authorization = [new HangfireDashboardAuthFilter()]
    });

    // ── Hangfire Jobs Recorrentes (M05) ───────────────────────────────────────
    RecurringJob.AddOrUpdate<LembreteAgendamentoJob>(
        "lembretes-agendamentos",
        job => job.ExecutarAsync(),
        "*/15 * * * *"); // a cada 15 minutos

    app.MapControllers();
    app.MapHealthChecks("/health");

    await app.RunAsync();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Aplicação encerrada inesperadamente.");
}
finally
{
    Log.CloseAndFlush();
}

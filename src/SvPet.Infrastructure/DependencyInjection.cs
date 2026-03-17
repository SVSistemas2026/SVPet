using Hangfire;
using Hangfire.MySql;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;
using SvPet.Infrastructure.Data;
using SvPet.Infrastructure.Identity;
using SvPet.Infrastructure.Integrations;
using System.Text;

namespace SvPet.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // ── EF Core + MySQL (Pomelo) ──────────────────────────────────────────
        var connStr = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("ConnectionString 'DefaultConnection' não configurada.");

        services.AddDbContext<AppDbContext>(options =>
            options.UseMySql(connStr,
                ServerVersion.AutoDetect(connStr),
                mysql =>
                {
                    mysql.MigrationsAssembly("SvPet.Infrastructure");
                    mysql.EnableRetryOnFailure(3);
                })
            // NOTA: UseSnakeCaseNamingConvention removido — conflita com Identity
        );

        // Registra a interface (para injeção nos Services sem depender de Infrastructure)
        services.AddScoped<IAppDbContext>(sp => sp.GetRequiredService<AppDbContext>());

        // ── ASP.NET Identity ─────────────────────────────────────────────────
        services.AddIdentity<ApplicationUser, IdentityRole>(opt =>
        {
            opt.Password.RequiredLength = 8;
            opt.Password.RequireUppercase = true;
            opt.Password.RequireLowercase = true;
            opt.Password.RequireDigit = true;
            opt.Password.RequireNonAlphanumeric = true;
            opt.User.RequireUniqueEmail = true;
            opt.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
            opt.Lockout.MaxFailedAccessAttempts = 5;
        })
        .AddEntityFrameworkStores<AppDbContext>()
        .AddDefaultTokenProviders()
        .AddErrorDescriber<PortugueseIdentityErrorDescriber>();

        // ── JWT ──────────────────────────────────────────────────────────────
        var secret = configuration["JWT:Secret"]
            ?? throw new InvalidOperationException("JWT:Secret não configurado.");

        services.AddAuthentication(opt =>
        {
            opt.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            opt.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(opt =>
        {
            opt.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret)),
                ValidateIssuer = true,
                ValidIssuer = configuration["JWT:Issuer"],
                ValidateAudience = true,
                ValidAudience = configuration["JWT:Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            };
        });

        // ── Hangfire ─────────────────────────────────────────────────────────
        services.AddHangfire(config =>
            config.UseStorage(new MySqlStorage(connStr, new MySqlStorageOptions
            {
                TablesPrefix = "Hangfire_",
                PrepareSchemaIfNecessary = true,
                QueuePollInterval = TimeSpan.FromSeconds(15),
                JobExpirationCheckInterval = TimeSpan.FromHours(1),
                CountersAggregateInterval = TimeSpan.FromMinutes(5),
                DashboardJobListLimit = 50_000,
                TransactionTimeout = TimeSpan.FromMinutes(1)
            })));

        services.AddHangfireServer(opt =>
        {
            opt.WorkerCount = 5;
            opt.Queues = ["default", "critico"];
        });

        // ── IJwtService ──────────────────────────────────────────────────────
        services.AddScoped<IJwtService, JwtService>();

        // ── WhatsApp HTTP Client (M05) ────────────────────────────────────────
        services.AddHttpClient("WhatsApp");
        services.AddScoped<IWhatsAppClient, WhatsAppClient>();

        return services;
    }
}

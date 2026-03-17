using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using SvPet.Application.Interfaces;
using SvPet.Application.Services;

namespace SvPet.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // Módulo 01 — Auth
        services.AddScoped<IAuthService, AuthService>();

        // Módulo 02 — Tutor + Pet
        services.AddScoped<ITutorService, TutorService>();
        services.AddScoped<IPetService, PetService>();

        // Módulo 03 — Agenda
        services.AddScoped<IAgendaService, AgendaService>();

        // Módulo 04 — Serviços + Workflow
        services.AddScoped<IServicoService, ServicoService>();
        services.AddScoped<IFichaService, FichaService>();

        // Módulo 05 — Notificações WhatsApp
        services.AddScoped<INotificacaoService, NotificacaoService>();

        // Módulo 06 — Financeiro
        services.AddScoped<IFinanceiroService, FinanceiroService>();

        // Módulo 07 — Blog
        services.AddScoped<IPostService, PostService>();

        // Módulo 08 — Relatórios
        services.AddScoped<IRelatorioService, RelatorioService>();

        // Módulo 09 — Funcionários
        services.AddScoped<IFuncionarioService, FuncionarioService>();

        // Módulo 10 — Dashboard
        services.AddScoped<IDashboardService, DashboardService>();

        services.AddValidatorsFromAssembly(typeof(DependencyInjection).Assembly);
        return services;
    }
}

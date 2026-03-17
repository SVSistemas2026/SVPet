using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using SvPet.Domain.Entities;
using SvPet.Domain.Enums;

namespace SvPet.Infrastructure.Data.Seed;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<AppDbContext>>();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        // Seed Roles
        foreach (var role in PerfilUsuario.Todos)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
                logger.LogInformation("Role '{Role}' criada.", role);
            }
        }

        // Seed Admin default
        var adminEmail = config["Seed:AdminEmail"] ?? "admin@svpet.com.br";
        var adminSenha = config["Seed:AdminSenha"] ?? "Admin@123";
        var adminNome = config["Seed:AdminNome"] ?? "Administrador";

        var adminExiste = await userManager.FindByEmailAsync(adminEmail);
        if (adminExiste is null)
        {
            var admin = new ApplicationUser
            {
                Nome = adminNome,
                Email = adminEmail,
                UserName = adminEmail,
                EmailConfirmed = true,
                CreatedAt = DateTime.UtcNow
            };

            var result = await userManager.CreateAsync(admin, adminSenha);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(admin, PerfilUsuario.Admin);
                logger.LogInformation("Admin padrão criado: {Email}", adminEmail);
            }
            else
            {
                logger.LogError("Falha ao criar admin padrão: {Errors}",
                    string.Join(", ", result.Errors.Select(e => e.Description)));
            }
        }

        // Seed ConfiguracaoAgenda (singleton Id=1)
        if (!await db.ConfiguracaoAgenda.AnyAsync())
        {
            var cfg = new ConfiguracaoAgenda
            {
                Id = 1,
                DuracaoSlotMinutos = 60,
                IntervaloEntreSlotMinutos = 15,
                LimiteReservasAntecipacaoDias = 30,
                CancelamentoMinimoHoras = 2,
                CreatedAt = DateTime.UtcNow
            };

            // Segunda a Sexta, 09:00–18:00 UTC
            var diasUteis = new[] {
                DayOfWeek.Monday,
                DayOfWeek.Tuesday,
                DayOfWeek.Wednesday,
                DayOfWeek.Thursday,
                DayOfWeek.Friday
            };

            foreach (var dia in diasUteis)
            {
                cfg.DiasSemana.Add(new ConfiguracaoDiaSemana
                {
                    DiaSemana = dia,
                    HoraInicio = new TimeOnly(9, 0),
                    HoraFim = new TimeOnly(18, 0),
                    Ativo = true,
                    CreatedAt = DateTime.UtcNow
                });
            }

            db.ConfiguracaoAgenda.Add(cfg);
            await db.SaveChangesAsync();
            logger.LogInformation("ConfiguracaoAgenda padrão criada.");
        }

        // Seed ConfiguracaoWhatsApp (singleton Id=1)
        if (!await db.ConfiguracaoWhatsApp.AnyAsync())
        {
            db.ConfiguracaoWhatsApp.Add(new ConfiguracaoWhatsApp
            {
                Id = 1,
                InstanceUrl = "http://localhost:8080",
                ApiKey = "",
                InstanceName = "svpet",
                HorasAntesLembrete = 24,
                Ativo = false,
                CreatedAt = DateTime.UtcNow
            });
            await db.SaveChangesAsync();
            logger.LogInformation("ConfiguracaoWhatsApp padrão criada (desativada).");
        }

        // Seed CategoriasFinanceiras
        if (!await db.CategoriasFinanceiras.AnyAsync())
        {
            var categorias = new[]
            {
                new CategoriaFinanceira { CategoriaId = Guid.NewGuid(), Nome = "Serviços", Tipo = TipoLancamento.Receita, Ativo = true, CreatedAt = DateTime.UtcNow },
                new CategoriaFinanceira { CategoriaId = Guid.NewGuid(), Nome = "Produtos", Tipo = TipoLancamento.Receita, Ativo = true, CreatedAt = DateTime.UtcNow },
                new CategoriaFinanceira { CategoriaId = Guid.NewGuid(), Nome = "Outros (Receita)", Tipo = TipoLancamento.Receita, Ativo = true, CreatedAt = DateTime.UtcNow },
                new CategoriaFinanceira { CategoriaId = Guid.NewGuid(), Nome = "Fornecedores", Tipo = TipoLancamento.Despesa, Ativo = true, CreatedAt = DateTime.UtcNow },
                new CategoriaFinanceira { CategoriaId = Guid.NewGuid(), Nome = "Folha de Pagamento", Tipo = TipoLancamento.Despesa, Ativo = true, CreatedAt = DateTime.UtcNow },
                new CategoriaFinanceira { CategoriaId = Guid.NewGuid(), Nome = "Aluguel / Contas", Tipo = TipoLancamento.Despesa, Ativo = true, CreatedAt = DateTime.UtcNow },
                new CategoriaFinanceira { CategoriaId = Guid.NewGuid(), Nome = "Outros (Despesa)", Tipo = TipoLancamento.Despesa, Ativo = true, CreatedAt = DateTime.UtcNow },
            };
            db.CategoriasFinanceiras.AddRange(categorias);
            await db.SaveChangesAsync();
            logger.LogInformation("Categorias financeiras padrão criadas.");
        }

        // Seed TemplatesNotificacao
        if (!await db.TemplatesNotificacao.AnyAsync())
        {
            var templates = new[]
            {
                new TemplateNotificacao
                {
                    Evento = EventoNotificacao.AgendamentoCriado,
                    Mensagem = "Olá {{tutor_nome}}! 🐾 Seu agendamento para o(a) {{pet_nome}} foi recebido.\n📅 Data: {{data_hora}}\n✂️ Serviço: {{servico_nome}}\n\nAguarde a confirmação da nossa equipe!",
                    Ativo = true, CreatedAt = DateTime.UtcNow
                },
                new TemplateNotificacao
                {
                    Evento = EventoNotificacao.AgendamentoConfirmado,
                    Mensagem = "Ótima notícia, {{tutor_nome}}! ✅ O agendamento do(a) {{pet_nome}} foi *confirmado*!\n📅 {{data_hora}}\n✂️ {{servico_nome}}\n\nTe esperamos! 🐶",
                    Ativo = true, CreatedAt = DateTime.UtcNow
                },
                new TemplateNotificacao
                {
                    Evento = EventoNotificacao.LembreteAntes,
                    Mensagem = "Olá {{tutor_nome}}! ⏰ Lembrete: amanhã temos o agendamento do(a) {{pet_nome}}.\n📅 {{data_hora}}\n✂️ {{servico_nome}}\n\nQualquer dúvida, entre em contato!",
                    Ativo = true, CreatedAt = DateTime.UtcNow
                },
                new TemplateNotificacao
                {
                    Evento = EventoNotificacao.AgendamentoCancelado,
                    Mensagem = "{{tutor_nome}}, seu agendamento do(a) {{pet_nome}} em {{data_hora}} foi *cancelado*.\nMotivo: {{motivo_cancelamento}}\n\nPara remarcar, acesse o app ou entre em contato.",
                    Ativo = true, CreatedAt = DateTime.UtcNow
                },
                new TemplateNotificacao
                {
                    Evento = EventoNotificacao.AgendamentoConcluido,
                    Mensagem = "O atendimento do(a) {{pet_nome}} foi *concluído* com sucesso! 🎉\n\nAcesse o app para ver a ficha de atendimento com recomendações personalizadas. Até a próxima! 🐾",
                    Ativo = true, CreatedAt = DateTime.UtcNow
                }
            };

            db.TemplatesNotificacao.AddRange(templates);
            await db.SaveChangesAsync();
            logger.LogInformation("Templates de notificação padrão criados.");
        }
    }
}

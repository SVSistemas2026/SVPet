using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using SvPet.Domain.Entities;

namespace SvPet.Application.Interfaces;

public interface IAppDbContext
{
    // Módulo 02
    DbSet<Tutor> Tutores { get; }
    DbSet<Pet> Pets { get; }

    // Módulo 03
    DbSet<ConfiguracaoAgenda> ConfiguracaoAgenda { get; }
    DbSet<ConfiguracaoDiaSemana> ConfiguracaoDiasSemana { get; }
    DbSet<BloqueioAgenda> BloqueiosAgenda { get; }
    DbSet<Agendamento> Agendamentos { get; }
    DbSet<AgendamentoRecorrente> AgendamentosRecorrentes { get; }

    // Módulo 04
    DbSet<Servico> Servicos { get; }
    DbSet<FichaAtendimento> FichasAtendimento { get; }

    // Módulo 05
    DbSet<ConfiguracaoWhatsApp> ConfiguracaoWhatsApp { get; }
    DbSet<TemplateNotificacao> TemplatesNotificacao { get; }
    DbSet<LogNotificacao> LogsNotificacao { get; }

    // Módulo 06
    DbSet<CategoriaFinanceira> CategoriasFinanceiras { get; }
    DbSet<LancamentoFinanceiro> LancamentosFinanceiros { get; }

    // Módulo 07
    DbSet<Post> Posts { get; }

    // Módulo 09
    DbSet<Funcionario> Funcionarios { get; }

    DatabaseFacade Database { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}

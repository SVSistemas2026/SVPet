using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;

namespace SvPet.Infrastructure.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<ApplicationUser>(options), IAppDbContext
{
    // Módulo 02
    public DbSet<Tutor> Tutores => Set<Tutor>();
    public DbSet<Pet> Pets => Set<Pet>();

    // Módulo 03
    public DbSet<ConfiguracaoAgenda> ConfiguracaoAgenda => Set<ConfiguracaoAgenda>();
    public DbSet<ConfiguracaoDiaSemana> ConfiguracaoDiasSemana => Set<ConfiguracaoDiaSemana>();
    public DbSet<BloqueioAgenda> BloqueiosAgenda => Set<BloqueioAgenda>();
    public DbSet<Agendamento> Agendamentos => Set<Agendamento>();
    public DbSet<AgendamentoRecorrente> AgendamentosRecorrentes => Set<AgendamentoRecorrente>();

    // Módulo 04
    public DbSet<Servico> Servicos => Set<Servico>();
    public DbSet<FichaAtendimento> FichasAtendimento => Set<FichaAtendimento>();

    // Módulo 05
    public DbSet<ConfiguracaoWhatsApp> ConfiguracaoWhatsApp => Set<ConfiguracaoWhatsApp>();
    public DbSet<TemplateNotificacao> TemplatesNotificacao => Set<TemplateNotificacao>();
    public DbSet<LogNotificacao> LogsNotificacao => Set<LogNotificacao>();

    // Módulo 06
    public DbSet<CategoriaFinanceira> CategoriasFinanceiras => Set<CategoriaFinanceira>();
    public DbSet<LancamentoFinanceiro> LancamentosFinanceiros => Set<LancamentoFinanceiro>();

    // Módulo 07
    public DbSet<Post> Posts => Set<Post>();

    // Módulo 09
    public DbSet<Funcionario> Funcionarios => Set<Funcionario>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // ── ApplicationUser ───────────────────────────────────────────────────
        builder.Entity<ApplicationUser>(e =>
        {
            e.Property(x => x.Nome).HasMaxLength(150).IsRequired();
            e.Property(x => x.RefreshToken).HasMaxLength(500);
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_Users_IsDeleted");
            e.Property(x => x.CreatedAt).HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
            e.Property(x => x.UpdatedAt).HasConversion(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
            e.Property(x => x.RefreshTokenExpiry).HasConversion(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
        });

        // ── Tutor ─────────────────────────────────────────────────────────────
        builder.Entity<Tutor>(e =>
        {
            e.HasKey(x => x.TutorId);
            e.Property(x => x.TutorId).HasColumnType("char(36)");
            e.Property(x => x.UsuarioId).HasMaxLength(36).IsRequired();
            e.Property(x => x.Telefone).HasMaxLength(20);
            e.Property(x => x.Cep).HasMaxLength(9);
            e.Property(x => x.Logradouro).HasMaxLength(200);
            e.Property(x => x.Numero).HasMaxLength(20);
            e.Property(x => x.Complemento).HasMaxLength(100);
            e.Property(x => x.Bairro).HasMaxLength(100);
            e.Property(x => x.Cidade).HasMaxLength(100);
            e.Property(x => x.Estado).HasMaxLength(2);
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);
            e.HasIndex(x => x.UsuarioId).IsUnique().HasDatabaseName("UK_Tutores_UsuarioId");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_Tutores_IsDeleted");
            e.HasOne(x => x.Usuario).WithOne().HasForeignKey<Tutor>(x => x.UsuarioId).OnDelete(DeleteBehavior.Restrict);
            e.HasMany(x => x.Pets).WithOne(p => p.Tutor).HasForeignKey(p => p.TutorId).OnDelete(DeleteBehavior.Restrict);
            UtcConversions<Tutor>(e);
        });

        // ── Pet ───────────────────────────────────────────────────────────────
        builder.Entity<Pet>(e =>
        {
            e.HasKey(x => x.PetId);
            e.Property(x => x.PetId).HasColumnType("char(36)");
            e.Property(x => x.TutorId).HasColumnType("char(36)");
            e.Property(x => x.Nome).HasMaxLength(100).IsRequired();
            e.Property(x => x.Especie).HasConversion<int>();
            e.Property(x => x.Raca).HasMaxLength(100);
            e.Property(x => x.Observacoes).HasColumnType("text");
            e.Property(x => x.FotoUrl).HasMaxLength(500);
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);
            e.HasIndex(x => x.TutorId).HasDatabaseName("IX_Pets_TutorId");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_Pets_IsDeleted");
            e.HasIndex(x => x.Especie).HasDatabaseName("IX_Pets_Especie");
            UtcConversions<Pet>(e);
        });

        // ── ConfiguracaoAgenda ────────────────────────────────────────────────
        builder.Entity<ConfiguracaoAgenda>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).ValueGeneratedOnAdd();
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.HasMany(x => x.DiasSemana)
                .WithOne(d => d.Configuracao)
                .HasForeignKey(d => d.ConfiguracaoAgendaId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // ── ConfiguracaoDiaSemana ─────────────────────────────────────────────
        builder.Entity<ConfiguracaoDiaSemana>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.DiaSemana).HasConversion<int>();
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.HasIndex(x => new { x.ConfiguracaoAgendaId, x.DiaSemana })
                .IsUnique().HasDatabaseName("UK_ConfigDia_ConfigId_DiaSemana");
        });

        // ── BloqueioAgenda ────────────────────────────────────────────────────
        builder.Entity<BloqueioAgenda>(e =>
        {
            e.HasKey(x => x.BloqueioId);
            e.Property(x => x.BloqueioId).HasColumnType("char(36)");
            e.Property(x => x.Motivo).HasMaxLength(300).IsRequired();
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);
            e.HasIndex(x => new { x.DataInicio, x.DataFim }).HasDatabaseName("IX_Bloqueios_Datas");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_Bloqueios_IsDeleted");
            UtcConversions<BloqueioAgenda>(e);
        });

        // ── Agendamento ───────────────────────────────────────────────────────
        builder.Entity<Agendamento>(e =>
        {
            e.HasKey(x => x.AgendamentoId);
            e.Property(x => x.AgendamentoId).HasColumnType("char(36)");
            e.Property(x => x.TutorId).HasColumnType("char(36)");
            e.Property(x => x.PetId).HasColumnType("char(36)");
            e.Property(x => x.Status).HasConversion<int>();
            e.Property(x => x.Observacoes).HasMaxLength(500);
            e.Property(x => x.MotivoCancelamento).HasMaxLength(300);
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);

            e.HasIndex(x => x.TutorId).HasDatabaseName("IX_Agendamentos_TutorId");
            e.HasIndex(x => x.DataHoraInicio).HasDatabaseName("IX_Agendamentos_DataHoraInicio");
            e.HasIndex(x => x.Status).HasDatabaseName("IX_Agendamentos_Status");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_Agendamentos_IsDeleted");

            e.HasOne(x => x.Tutor).WithMany()
                .HasForeignKey(x => x.TutorId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Pet).WithMany()
                .HasForeignKey(x => x.PetId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Servico).WithMany()
                .HasForeignKey(x => x.ServicoId).IsRequired(false).OnDelete(DeleteBehavior.Restrict);
            e.Property(x => x.ServicoId).HasColumnType("char(36)");
            e.Property(x => x.PrecoFixado).HasColumnType("decimal(10,2)");

            e.Property(x => x.DataHoraInicio)
                .HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
            e.Property(x => x.DataHoraFim)
                .HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
            UtcConversions<Agendamento>(e);
        });

        // ── AgendamentoRecorrente ─────────────────────────────────────────────
        builder.Entity<AgendamentoRecorrente>(e =>
        {
            e.HasKey(x => x.AgendamentoRecorrenteId);
            e.Property(x => x.AgendamentoRecorrenteId).HasColumnType("char(36)");
            e.Property(x => x.TutorId).HasColumnType("char(36)");
            e.Property(x => x.PetId).HasColumnType("char(36)");
            e.Property(x => x.ServicoId).HasColumnType("char(36)");
            e.Property(x => x.DiaSemana).HasConversion<int>();
            e.Property(x => x.Frequencia).HasConversion<int>();
            e.Property(x => x.Observacoes).HasMaxLength(500);
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);
            e.HasIndex(x => x.TutorId).HasDatabaseName("IX_AgendRecorrentes_TutorId");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_AgendRecorrentes_IsDeleted");
            e.HasIndex(x => new { x.DiaSemana, x.DataInicio, x.DataFim })
                .HasDatabaseName("IX_AgendRecorrentes_DiaSemana_Datas");
            e.HasOne(x => x.Tutor).WithMany()
                .HasForeignKey(x => x.TutorId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Pet).WithMany()
                .HasForeignKey(x => x.PetId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Servico).WithMany()
                .HasForeignKey(x => x.ServicoId).IsRequired(false).OnDelete(DeleteBehavior.Restrict);
            UtcConversions<AgendamentoRecorrente>(e);
        });

        // ── Servico ───────────────────────────────────────────────────────────
        builder.Entity<Servico>(e =>
        {
            e.HasKey(x => x.ServicoId);
            e.Property(x => x.ServicoId).HasColumnType("char(36)");
            e.Property(x => x.Nome).HasMaxLength(200).IsRequired();
            e.Property(x => x.Descricao).HasMaxLength(1000);
            e.Property(x => x.Preco).HasColumnType("decimal(10,2)");
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);
            e.HasIndex(x => x.Ativo).HasDatabaseName("IX_Servicos_Ativo");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_Servicos_IsDeleted");
            UtcConversions<Servico>(e);
        });

        // ── FichaAtendimento ──────────────────────────────────────────────────
        builder.Entity<FichaAtendimento>(e =>
        {
            e.HasKey(x => x.FichaId);
            e.Property(x => x.FichaId).HasColumnType("char(36)");
            e.Property(x => x.AgendamentoId).HasColumnType("char(36)");
            e.Property(x => x.PesoKg).HasColumnType("decimal(5,2)");
            e.Property(x => x.ObservacoesAtendimento).HasMaxLength(2000);
            e.Property(x => x.RecomendacoesTutor).HasMaxLength(2000);
            e.Property(x => x.FuncionarioId).HasMaxLength(36).IsRequired();
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.HasIndex(x => x.AgendamentoId).IsUnique().HasDatabaseName("UK_Fichas_AgendamentoId");
            e.HasOne(x => x.Agendamento).WithOne(a => a.Ficha)
                .HasForeignKey<FichaAtendimento>(x => x.AgendamentoId)
                .OnDelete(DeleteBehavior.Cascade);
            e.Property(x => x.CreatedAt).HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
            e.Property(x => x.UpdatedAt).HasConversion(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
        });

        // ── ConfiguracaoWhatsApp ──────────────────────────────────────────────
        builder.Entity<ConfiguracaoWhatsApp>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.InstanceUrl).HasMaxLength(500);
            e.Property(x => x.ApiKey).HasMaxLength(200);
            e.Property(x => x.InstanceName).HasMaxLength(100);
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.CreatedAt).HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
            e.Property(x => x.UpdatedAt).HasConversion(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
        });

        // ── TemplateNotificacao ───────────────────────────────────────────────
        builder.Entity<TemplateNotificacao>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Evento).HasConversion<int>();
            e.Property(x => x.Mensagem).HasMaxLength(2000).IsRequired();
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.HasIndex(x => x.Evento).IsUnique().HasDatabaseName("UK_Templates_Evento");
            e.Property(x => x.CreatedAt).HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
            e.Property(x => x.UpdatedAt).HasConversion(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
        });

        // ── LogNotificacao ────────────────────────────────────────────────────
        builder.Entity<LogNotificacao>(e =>
        {
            e.HasKey(x => x.LogId);
            e.Property(x => x.LogId).HasColumnType("char(36)");
            e.Property(x => x.AgendamentoId).HasColumnType("char(36)");
            e.Property(x => x.Evento).HasConversion<int>();
            e.Property(x => x.Destinatario).HasMaxLength(20);
            e.Property(x => x.MensagemEnviada).HasMaxLength(2000);
            e.Property(x => x.ErroDetalhes).HasMaxLength(1000);
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.HasIndex(x => x.AgendamentoId).HasDatabaseName("IX_Logs_AgendamentoId");
            e.HasIndex(x => x.CreatedAt).HasDatabaseName("IX_Logs_CreatedAt");
            e.HasIndex(x => x.Sucesso).HasDatabaseName("IX_Logs_Sucesso");
            e.HasOne(x => x.Agendamento).WithMany()
                .HasForeignKey(x => x.AgendamentoId).OnDelete(DeleteBehavior.Cascade);
            e.Property(x => x.CreatedAt).HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
            e.Property(x => x.UpdatedAt).HasConversion(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
        });

        // ── CategoriaFinanceira ───────────────────────────────────────────────
        builder.Entity<CategoriaFinanceira>(e =>
        {
            e.HasKey(x => x.CategoriaId);
            e.Property(x => x.CategoriaId).HasColumnType("char(36)");
            e.Property(x => x.Nome).HasMaxLength(150).IsRequired();
            e.Property(x => x.Tipo).HasConversion<int>();
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);
            e.HasIndex(x => x.Tipo).HasDatabaseName("IX_CategoriasFinanceiras_Tipo");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_CategoriasFinanceiras_IsDeleted");
            UtcConversions<CategoriaFinanceira>(e);
        });

        // ── LancamentoFinanceiro ──────────────────────────────────────────────
        builder.Entity<LancamentoFinanceiro>(e =>
        {
            e.HasKey(x => x.LancamentoId);
            e.Property(x => x.LancamentoId).HasColumnType("char(36)");
            e.Property(x => x.CategoriaId).HasColumnType("char(36)");
            e.Property(x => x.AgendamentoId).HasColumnType("char(36)");
            e.Property(x => x.Tipo).HasConversion<int>();
            e.Property(x => x.Descricao).HasMaxLength(500).IsRequired();
            e.Property(x => x.Valor).HasColumnType("decimal(10,2)");
            e.Property(x => x.Observacoes).HasMaxLength(1000);
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);
            e.HasIndex(x => x.DataLancamento).HasDatabaseName("IX_Lancamentos_DataLancamento");
            e.HasIndex(x => x.Tipo).HasDatabaseName("IX_Lancamentos_Tipo");
            e.HasIndex(x => x.AgendamentoId).HasDatabaseName("IX_Lancamentos_AgendamentoId");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_Lancamentos_IsDeleted");
            e.HasOne(x => x.Categoria).WithMany()
                .HasForeignKey(x => x.CategoriaId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Agendamento).WithMany()
                .HasForeignKey(x => x.AgendamentoId).IsRequired(false).OnDelete(DeleteBehavior.SetNull);
            UtcConversions<LancamentoFinanceiro>(e);
        });

        // ── Post ──────────────────────────────────────────────────────────────
        builder.Entity<Post>(e =>
        {
            e.HasKey(x => x.PostId);
            e.Property(x => x.PostId).HasColumnType("char(36)");
            e.Property(x => x.Titulo).HasMaxLength(200).IsRequired();
            e.Property(x => x.Slug).HasMaxLength(220).IsRequired();
            e.Property(x => x.Resumo).HasMaxLength(500).IsRequired();
            e.Property(x => x.Conteudo).HasColumnType("longtext").IsRequired();
            e.Property(x => x.FotoUrl).HasMaxLength(500);
            e.Property(x => x.Tags).HasMaxLength(500);
            e.Property(x => x.AutorId).HasMaxLength(36).IsRequired();
            e.Property(x => x.AutorNome).HasMaxLength(150).IsRequired();
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);
            e.HasIndex(x => x.Slug).IsUnique().HasDatabaseName("UK_Posts_Slug");
            e.HasIndex(x => x.Publicado).HasDatabaseName("IX_Posts_Publicado");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_Posts_IsDeleted");
            e.Property(x => x.PublicadoEm)
                .HasConversion(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
            UtcConversions<Post>(e);
        });

        // ── Funcionario ───────────────────────────────────────────────────────
        builder.Entity<Funcionario>(e =>
        {
            e.HasKey(x => x.FuncionarioId);
            e.Property(x => x.FuncionarioId).HasColumnType("char(36)");
            e.Property(x => x.UsuarioId).HasMaxLength(36).IsRequired();
            e.Property(x => x.Cargo).HasMaxLength(100);
            e.Property(x => x.Especialidades).HasMaxLength(500);
            e.Property(x => x.CreatedBy).HasMaxLength(36);
            e.Property(x => x.UpdatedBy).HasMaxLength(36);
            e.Property(x => x.DeletedBy).HasMaxLength(36);
            e.HasIndex(x => x.UsuarioId).IsUnique().HasDatabaseName("UK_Funcionarios_UsuarioId");
            e.HasIndex(x => x.IsDeleted).HasDatabaseName("IX_Funcionarios_IsDeleted");
            e.HasOne(x => x.Usuario).WithOne()
                .HasForeignKey<Funcionario>(x => x.UsuarioId).OnDelete(DeleteBehavior.Restrict);
            UtcConversions<Funcionario>(e);
        });

        foreach (var entityType in builder.Model.GetEntityTypes())
            entityType.SetCharSet("utf8mb4");
    }

    public override int SaveChanges() { AtualizarAuditoria(); return base.SaveChanges(); }
    public override Task<int> SaveChangesAsync(CancellationToken ct = default) { AtualizarAuditoria(); return base.SaveChangesAsync(ct); }

    private void AtualizarAuditoria()
    {
        var now = DateTime.UtcNow;
        foreach (var e in ChangeTracker.Entries<ApplicationUser>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<Tutor>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<Pet>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<ConfiguracaoAgenda>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<BloqueioAgenda>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<Agendamento>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<AgendamentoRecorrente>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<Servico>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<FichaAtendimento>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<ConfiguracaoWhatsApp>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<TemplateNotificacao>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<LogNotificacao>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<CategoriaFinanceira>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<LancamentoFinanceiro>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<Post>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
        foreach (var e in ChangeTracker.Entries<Funcionario>().Where(e => e.State == EntityState.Modified)) e.Entity.UpdatedAt = now;
    }

    // Helper: conversão UTC para SoftDeleteEntity
    private static void UtcConversions<T>(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<T> e)
        where T : SoftDeleteEntity
    {
        e.Property(x => x.CreatedAt).HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
        e.Property(x => x.UpdatedAt).HasConversion(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
        e.Property(x => x.DeletedAt).HasConversion(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
    }
}

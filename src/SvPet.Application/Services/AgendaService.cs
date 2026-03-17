using System.Data;
using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Agenda;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;
using SvPet.Domain.Enums;

namespace SvPet.Application.Services;

public class AgendaService(IAppDbContext db, ITutorService tutorService) : IAgendaService
{
    // ── Configuração ─────────────────────────────────────────────────────────

    public async Task<ConfiguracaoAgendaDto> ObterConfiguracaoAsync(CancellationToken ct = default)
    {
        var config = await db.ConfiguracaoAgenda
            .AsNoTracking()
            .Include(c => c.DiasSemana)
            .FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Configuração de agenda não encontrada. Execute o seed.");

        return MapearConfigDto(config);
    }

    public async Task<ConfiguracaoAgendaDto> SalvarConfiguracaoAsync(
        SalvarConfiguracaoAgendaDto dto, string userId, CancellationToken ct = default)
    {
        var config = await db.ConfiguracaoAgenda
            .Include(c => c.DiasSemana)
            .FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Configuração de agenda não encontrada.");

        config.DuracaoSlotMinutos = dto.DuracaoSlotMinutos;
        config.IntervaloEntreSlotMinutos = dto.IntervaloEntreSlotMinutos;
        config.LimiteReservasAntecipacaoDias = dto.LimiteReservasAntecipacaoDias;
        config.CancelamentoMinimoHoras = dto.CancelamentoMinimoHoras;
        config.UpdatedAt = DateTime.UtcNow;
        config.UpdatedBy = userId;

        // Recria configuração dos dias
        db.ConfiguracaoDiasSemana.RemoveRange(config.DiasSemana);

        config.DiasSemana = dto.DiasSemana.Select(d => new ConfiguracaoDiaSemana
        {
            ConfiguracaoAgendaId = config.Id,
            DiaSemana = (DayOfWeek)d.DiaSemana,
            HoraInicio = TimeOnly.Parse(d.HoraInicio),
            HoraFim = TimeOnly.Parse(d.HoraFim),
            Ativo = d.Ativo,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = userId
        }).ToList();

        await db.SaveChangesAsync(ct);
        return MapearConfigDto(config);
    }

    // ── Bloqueios ────────────────────────────────────────────────────────────

    public async Task<IEnumerable<BloqueioAgendaDto>> ListarBloqueiosAsync(
        int mes, int ano, CancellationToken ct = default)
    {
        var inicioMes = new DateOnly(ano, mes, 1);
        var fimMes = inicioMes.AddMonths(1).AddDays(-1);

        return await db.BloqueiosAgenda
            .AsNoTracking()
            .Where(b => !b.IsDeleted && b.DataInicio <= fimMes && b.DataFim >= inicioMes)
            .OrderBy(b => b.DataInicio)
            .Select(b => new BloqueioAgendaDto(
                b.BloqueioId, b.DataInicio, b.DataFim,
                b.HoraInicio.HasValue ? b.HoraInicio.Value.ToString("HH:mm") : null,
                b.HoraFim.HasValue ? b.HoraFim.Value.ToString("HH:mm") : null,
                b.DiaTodo, b.Motivo, b.CreatedAt))
            .ToListAsync(ct);
    }

    public async Task<BloqueioAgendaDto> CriarBloqueioAsync(
        CriarBloqueioDto dto, string userId, CancellationToken ct = default)
    {
        var bloqueio = new BloqueioAgenda
        {
            BloqueioId = Guid.NewGuid(),
            DataInicio = dto.DataInicio,
            DataFim = dto.DataFim,
            DiaTodo = dto.DiaTodo,
            HoraInicio = dto.DiaTodo ? null : (dto.HoraInicio is not null ? TimeOnly.Parse(dto.HoraInicio) : null),
            HoraFim = dto.DiaTodo ? null : (dto.HoraFim is not null ? TimeOnly.Parse(dto.HoraFim) : null),
            Motivo = dto.Motivo,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = userId
        };

        db.BloqueiosAgenda.Add(bloqueio);
        await db.SaveChangesAsync(ct);

        return new BloqueioAgendaDto(
            bloqueio.BloqueioId, bloqueio.DataInicio, bloqueio.DataFim,
            bloqueio.HoraInicio?.ToString("HH:mm"), bloqueio.HoraFim?.ToString("HH:mm"),
            bloqueio.DiaTodo, bloqueio.Motivo, bloqueio.CreatedAt);
    }

    public async Task<BloqueioAgendaDto?> ObterBloqueioAsync(Guid id, CancellationToken ct = default)
    {
        var b = await db.BloqueiosAgenda
            .AsNoTracking()
            .FirstOrDefaultAsync(b => b.BloqueioId == id && !b.IsDeleted, ct);

        if (b is null) return null;

        return new BloqueioAgendaDto(
            b.BloqueioId, b.DataInicio, b.DataFim,
            b.HoraInicio?.ToString("HH:mm"), b.HoraFim?.ToString("HH:mm"),
            b.DiaTodo, b.Motivo, b.CreatedAt);
    }

    public async Task RemoverBloqueioAsync(Guid id, string userId, CancellationToken ct = default)
    {
        var bloqueio = await db.BloqueiosAgenda
            .FirstOrDefaultAsync(b => b.BloqueioId == id && !b.IsDeleted, ct)
            ?? throw new NotFoundException("Bloqueio não encontrado.");

        bloqueio.IsDeleted = true;
        bloqueio.DeletedAt = DateTime.UtcNow;
        bloqueio.DeletedBy = userId;
        await db.SaveChangesAsync(ct);
    }

    // ── Slots ────────────────────────────────────────────────────────────────

    public async Task<IEnumerable<SlotDto>> ObterSlotsDisponiveisAsync(
        DateOnly data, Guid? servicoId = null, CancellationToken ct = default)
    {
        var config = await db.ConfiguracaoAgenda
            .AsNoTracking()
            .Include(c => c.DiasSemana)
            .FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Configuração de agenda não encontrada.");

        var diaCfg = config.DiasSemana
            .FirstOrDefault(d => d.DiaSemana == data.DayOfWeek && d.Ativo);

        if (diaCfg is null) return [];

        // Resolve duração: usa serviço se informado
        int duracaoMinutos = config.DuracaoSlotMinutos;
        if (servicoId.HasValue)
        {
            var servico = await db.Servicos.AsNoTracking()
                .FirstOrDefaultAsync(s => s.ServicoId == servicoId.Value && !s.IsDeleted && s.Ativo, ct);
            if (servico is not null)
                duracaoMinutos = servico.DuracaoMinutos;
        }

        var bloqueios = await db.BloqueiosAgenda
            .AsNoTracking()
            .Where(b => !b.IsDeleted && b.DataInicio <= data && b.DataFim >= data)
            .ToListAsync(ct);

        var inicioDia = DateTime.SpecifyKind(data.ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc);
        var fimDia    = DateTime.SpecifyKind(data.ToDateTime(TimeOnly.MaxValue), DateTimeKind.Utc);

        var agendamentos = await db.Agendamentos
            .AsNoTracking()
            .Where(a => !a.IsDeleted
                && a.Status != StatusAgendamento.Cancelado
                && a.DataHoraInicio >= inicioDia
                && a.DataHoraInicio <= fimDia)
            .ToListAsync(ct);

        // Recorrentes ativos que cobrem este dia da semana
        var recorrentes = await db.AgendamentosRecorrentes
            .AsNoTracking()
            .Where(r => !r.IsDeleted && r.Ativo
                && r.DiaSemana == data.DayOfWeek
                && r.DataInicio <= data && r.DataFim >= data)
            .ToListAsync(ct);

        return GerarSlots(data, config, diaCfg, duracaoMinutos, bloqueios, agendamentos, recorrentes);
    }

    // ── Agendamentos ─────────────────────────────────────────────────────────

    public async Task<IEnumerable<AgendamentoDto>> ListarAsync(
        FiltroAgendaDto filtro, CancellationToken ct = default)
    {
        var query = db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Tutor).ThenInclude(t => t.Usuario)
            .Include(a => a.Pet)
            .Include(a => a.Servico)
            .Include(a => a.Ficha)
            .Where(a => !a.IsDeleted);

        if (filtro.Mes.HasValue && filtro.Ano.HasValue)
        {
            var inicio = new DateTime(filtro.Ano.Value, filtro.Mes.Value, 1, 0, 0, 0, DateTimeKind.Utc);
            var fim = inicio.AddMonths(1);
            query = query.Where(a => a.DataHoraInicio >= inicio && a.DataHoraInicio < fim);
        }

        if (filtro.TutorId.HasValue)
            query = query.Where(a => a.TutorId == filtro.TutorId.Value);

        if (filtro.Status.HasValue)
            query = query.Where(a => a.Status == filtro.Status.Value);

        return await query
            .OrderBy(a => a.DataHoraInicio)
            .Select(a => MapearDto(a))
            .ToListAsync(ct);
    }

    public async Task<IEnumerable<AgendamentoDto>> ListarMeusAsync(
        string userId, int? mes, int? ano, CancellationToken ct = default)
    {
        var tutor = await tutorService.ObterOuCriarPorUsuarioIdAsync(userId, ct);

        var query = db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Tutor).ThenInclude(t => t.Usuario)
            .Include(a => a.Pet)
            .Include(a => a.Servico)
            .Include(a => a.Ficha)
            .Where(a => !a.IsDeleted && a.TutorId == tutor.TutorId);

        if (mes.HasValue && ano.HasValue)
        {
            var inicio = new DateTime(ano.Value, mes.Value, 1, 0, 0, 0, DateTimeKind.Utc);
            var fim = inicio.AddMonths(1);
            query = query.Where(a => a.DataHoraInicio >= inicio && a.DataHoraInicio < fim);
        }

        return await query
            .OrderBy(a => a.DataHoraInicio)
            .Select(a => MapearDto(a))
            .ToListAsync(ct);
    }

    public async Task<AgendamentoDto> ObterPorIdAsync(
        Guid id, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var ag = await db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Tutor).ThenInclude(t => t.Usuario)
            .Include(a => a.Pet)
            .Include(a => a.Servico)
            .Include(a => a.Ficha)
            .FirstOrDefaultAsync(a => a.AgendamentoId == id && !a.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento não encontrado.");

        if (!isAdmin && ag.Tutor.UsuarioId != userId)
            throw new ForbiddenException("Acesso negado a este agendamento.");

        return MapearDto(ag);
    }

    public async Task<AgendamentoDto> CriarAsync(
        CriarAgendamentoDto dto, string userId, CancellationToken ct = default)
    {
        var config = await db.ConfiguracaoAgenda
            .AsNoTracking()
            .Include(c => c.DiasSemana)
            .FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Configuração de agenda não encontrada.");

        var tutor = await tutorService.ObterOuCriarPorUsuarioIdAsync(userId, ct);

        var pet = await db.Pets
            .FirstOrDefaultAsync(p => p.PetId == dto.PetId && p.TutorId == tutor.TutorId && !p.IsDeleted, ct)
            ?? throw new NotFoundException("Pet não encontrado ou não pertence a este tutor.");

        ValidarDataAgendamento(dto.DataHoraInicio, config);

        // Resolve duração: usa o serviço se informado, caso contrário usa config
        Servico? servico = null;
        decimal? precoFixado = null;
        int duracaoMinutos = config.DuracaoSlotMinutos;

        if (dto.ServicoId.HasValue)
        {
            servico = await db.Servicos
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.ServicoId == dto.ServicoId.Value && !s.IsDeleted && s.Ativo, ct)
                ?? throw new NotFoundException("Serviço não encontrado ou inativo.");
            duracaoMinutos = servico.DuracaoMinutos;
            precoFixado = servico.Preco;
        }

        var dataHoraFim = dto.DataHoraInicio.AddMinutes(duracaoMinutos);

        // Transação para evitar duplo-booking
        await using var transaction = await db.Database
            .BeginTransactionAsync(IsolationLevel.RepeatableRead, ct);

        await ValidarDisponibilidadeAsync(dto.DataHoraInicio, dataHoraFim, null, config, ct);

        var agendamento = new Agendamento
        {
            AgendamentoId = Guid.NewGuid(),
            TutorId = tutor.TutorId,
            PetId = dto.PetId,
            ServicoId = dto.ServicoId,
            PrecoFixado = precoFixado,
            DataHoraInicio = dto.DataHoraInicio,
            DataHoraFim = dataHoraFim,
            Status = StatusAgendamento.Pendente,
            Observacoes = dto.Observacoes,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = userId
        };

        db.Agendamentos.Add(agendamento);
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        agendamento.Tutor = (await db.Tutores
            .Include(t => t.Usuario)
            .FirstAsync(t => t.TutorId == tutor.TutorId, ct));
        agendamento.Pet = pet;

        return MapearDto(agendamento);
    }

    public async Task<AgendamentoDto> RemarcarAsync(
        Guid id, RemarcarAgendamentoDto dto, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var ag = await db.Agendamentos
            .Include(a => a.Tutor).ThenInclude(t => t.Usuario)
            .Include(a => a.Pet)
            .FirstOrDefaultAsync(a => a.AgendamentoId == id && !a.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento não encontrado.");

        if (!isAdmin && ag.Tutor.UsuarioId != userId)
            throw new ForbiddenException("Acesso negado.");

        if (ag.Status == StatusAgendamento.Concluido || ag.Status == StatusAgendamento.Cancelado)
            throw new ValidationException(["Não é possível remarcar um agendamento concluído ou cancelado."]);

        var config = await db.ConfiguracaoAgenda
            .AsNoTracking()
            .Include(c => c.DiasSemana)
            .FirstOrDefaultAsync(ct)!;

        ValidarDataAgendamento(dto.NovaDataHoraInicio, config!);

        var novaFim = dto.NovaDataHoraInicio.AddMinutes(config!.DuracaoSlotMinutos);

        await using var transaction = await db.Database
            .BeginTransactionAsync(IsolationLevel.RepeatableRead, ct);

        await ValidarDisponibilidadeAsync(dto.NovaDataHoraInicio, novaFim, id, config, ct);

        // Cancela o atual
        ag.Status = StatusAgendamento.Cancelado;
        ag.MotivoCancelamento = "Remarcado pelo usuário";
        ag.UpdatedAt = DateTime.UtcNow;
        ag.UpdatedBy = userId;

        // Cria novo
        var novo = new Agendamento
        {
            AgendamentoId = Guid.NewGuid(),
            TutorId = ag.TutorId,
            PetId = ag.PetId,
            DataHoraInicio = dto.NovaDataHoraInicio,
            DataHoraFim = novaFim,
            Status = StatusAgendamento.Pendente,
            Observacoes = ag.Observacoes,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = userId
        };

        db.Agendamentos.Add(novo);
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        novo.Tutor = ag.Tutor;
        novo.Pet = ag.Pet;
        return MapearDto(novo);
    }

    public async Task<AgendamentoDto> CancelarAsync(
        Guid id, CancelarAgendamentoDto dto, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var ag = await db.Agendamentos
            .Include(a => a.Tutor).ThenInclude(t => t.Usuario)
            .Include(a => a.Pet)
            .FirstOrDefaultAsync(a => a.AgendamentoId == id && !a.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento não encontrado.");

        if (!isAdmin && ag.Tutor.UsuarioId != userId)
            throw new ForbiddenException("Acesso negado.");

        if (ag.Status is StatusAgendamento.Concluido or StatusAgendamento.Cancelado)
            throw new ValidationException(["Agendamento já está concluído ou cancelado."]);

        if (!isAdmin)
        {
            var config = await db.ConfiguracaoAgenda.AsNoTracking().FirstOrDefaultAsync(ct);
            if (config is not null)
            {
                var limiteHoras = config.CancelamentoMinimoHoras;
                if (ag.DataHoraInicio <= DateTime.UtcNow.AddHours(limiteHoras))
                    throw new ValidationException(
                        [$"Cancelamento deve ser feito com {limiteHoras}h de antecedência."]);
            }
        }

        ag.Status = StatusAgendamento.Cancelado;
        ag.MotivoCancelamento = dto.Motivo;
        ag.UpdatedAt = DateTime.UtcNow;
        ag.UpdatedBy = userId;

        await db.SaveChangesAsync(ct);
        return MapearDto(ag);
    }

    public async Task<AgendamentoDto> ConfirmarAsync(
        Guid id, string userId, CancellationToken ct = default)
    {
        var ag = await db.Agendamentos
            .Include(a => a.Tutor).ThenInclude(t => t.Usuario)
            .Include(a => a.Pet)
            .FirstOrDefaultAsync(a => a.AgendamentoId == id && !a.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento não encontrado.");

        if (ag.Status != StatusAgendamento.Pendente)
            throw new ValidationException(["Apenas agendamentos pendentes podem ser confirmados."]);

        ag.Status = StatusAgendamento.Confirmado;
        ag.UpdatedAt = DateTime.UtcNow;
        ag.UpdatedBy = userId;

        await db.SaveChangesAsync(ct);
        return MapearDto(ag);
    }

    public async Task AlterarStatusAsync(
        Guid id, StatusAgendamento novoStatus, string userId, CancellationToken ct = default)
    {
        var ag = await db.Agendamentos
            .FirstOrDefaultAsync(a => a.AgendamentoId == id && !a.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento não encontrado.");

        var transicoesValidas = new Dictionary<StatusAgendamento, StatusAgendamento[]>
        {
            [StatusAgendamento.Pendente]    = [StatusAgendamento.Confirmado, StatusAgendamento.Cancelado],
            [StatusAgendamento.Confirmado]  = [StatusAgendamento.EmExecucao, StatusAgendamento.Cancelado],
            [StatusAgendamento.EmExecucao]  = [StatusAgendamento.Concluido],
            [StatusAgendamento.Concluido]   = [],
            [StatusAgendamento.Cancelado]   = []
        };

        if (!transicoesValidas.TryGetValue(ag.Status, out var permitidos) || !permitidos.Contains(novoStatus))
            throw new ValidationException([$"Transição de '{ag.Status}' para '{novoStatus}' não é permitida."]);

        ag.Status = novoStatus;
        ag.UpdatedAt = DateTime.UtcNow;
        ag.UpdatedBy = userId;
        await db.SaveChangesAsync(ct);
    }

    // ── Privado ───────────────────────────────────────────────────────────────

    private IEnumerable<SlotDto> GerarSlots(
        DateOnly data,
        ConfiguracaoAgenda config,
        ConfiguracaoDiaSemana diaCfg,
        int duracaoMinutos,
        List<BloqueioAgenda> bloqueios,
        List<Agendamento> agendamentos,
        List<AgendamentoRecorrente> recorrentes)
    {
        var slots = new List<SlotDto>();
        var duracao  = TimeSpan.FromMinutes(duracaoMinutos);
        var intervalo = TimeSpan.FromMinutes(config.IntervaloEntreSlotMinutos);
        var horaAtual = diaCfg.HoraInicio;

        while (horaAtual.ToTimeSpan() + duracao <= diaCfg.HoraFim.ToTimeSpan())
        {
            var slotInicio = DateTime.SpecifyKind(data.ToDateTime(horaAtual), DateTimeKind.Utc);
            var slotFim    = slotInicio.Add(duracao);

            var disponivel = slotInicio > DateTime.UtcNow;

            if (disponivel)
                disponivel = !BloqueadoPorBloqueio(data, horaAtual,
                    TimeOnly.FromTimeSpan(horaAtual.ToTimeSpan() + duracao), bloqueios);

            if (disponivel)
                disponivel = !agendamentos.Any(a =>
                    slotInicio < a.DataHoraFim && slotFim > a.DataHoraInicio);

            // Bloquear slots ocupados por recorrentes
            if (disponivel)
                disponivel = !recorrentes.Any(r => r.HoraInicio == horaAtual);

            slots.Add(new SlotDto(slotInicio, slotFim, disponivel));
            horaAtual = TimeOnly.FromTimeSpan(horaAtual.ToTimeSpan() + duracao + intervalo);
        }

        return slots;
    }

    // ── Agendamentos Recorrentes ──────────────────────────────────────────────

    public async Task<IEnumerable<AgendamentoRecorrenteDto>> ListarRecorrentesAsync(
        CancellationToken ct = default)
    {
        return await db.AgendamentosRecorrentes
            .AsNoTracking()
            .Include(r => r.Tutor).ThenInclude(t => t.Usuario)
            .Include(r => r.Pet)
            .Include(r => r.Servico)
            .Where(r => !r.IsDeleted)
            .OrderBy(r => r.DiaSemana).ThenBy(r => r.HoraInicio)
            .Select(r => MapearRecorrenteDto(r))
            .ToListAsync(ct);
    }

    public async Task<AgendamentoRecorrenteDto> ObterRecorrentePorIdAsync(
        Guid id, CancellationToken ct = default)
    {
        var r = await db.AgendamentosRecorrentes
            .AsNoTracking()
            .Include(r => r.Tutor).ThenInclude(t => t.Usuario)
            .Include(r => r.Pet)
            .Include(r => r.Servico)
            .FirstOrDefaultAsync(r => r.AgendamentoRecorrenteId == id && !r.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento recorrente não encontrado.");
        return MapearRecorrenteDto(r);
    }

    public async Task<AgendamentoRecorrenteDto> CriarRecorrenteAsync(
        CriarAgendamentoRecorrenteDto dto, string userId, CancellationToken ct = default)
    {
        var r = new AgendamentoRecorrente
        {
            AgendamentoRecorrenteId = Guid.NewGuid(),
            TutorId    = dto.TutorId,
            PetId      = dto.PetId,
            ServicoId  = dto.ServicoId,
            DiaSemana  = (DayOfWeek)dto.DiaSemana,
            HoraInicio = TimeOnly.Parse(dto.HoraInicio),
            Frequencia = dto.Frequencia,
            DataInicio = dto.DataInicio,
            DataFim    = dto.DataFim,
            Ativo      = true,
            Observacoes = dto.Observacoes,
            CreatedAt  = DateTime.UtcNow,
            CreatedBy  = userId
        };

        db.AgendamentosRecorrentes.Add(r);
        await db.SaveChangesAsync(ct);

        r.Tutor = await db.Tutores
            .Include(t => t.Usuario)
            .FirstAsync(t => t.TutorId == r.TutorId, ct);
        r.Pet = await db.Pets.FirstAsync(p => p.PetId == r.PetId, ct);
        if (r.ServicoId.HasValue)
            r.Servico = await db.Servicos.FindAsync([r.ServicoId.Value], ct);

        return MapearRecorrenteDto(r);
    }

    public async Task<AgendamentoRecorrenteDto> AlterarAtivoRecorrenteAsync(
        Guid id, bool ativo, string userId, CancellationToken ct = default)
    {
        var r = await db.AgendamentosRecorrentes
            .Include(x => x.Tutor).ThenInclude(t => t.Usuario)
            .Include(x => x.Pet)
            .Include(x => x.Servico)
            .FirstOrDefaultAsync(x => x.AgendamentoRecorrenteId == id && !x.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento recorrente não encontrado.");

        r.Ativo = ativo;
        r.UpdatedAt = DateTime.UtcNow;
        r.UpdatedBy = userId;
        await db.SaveChangesAsync(ct);
        return MapearRecorrenteDto(r);
    }

    public async Task RemoverRecorrenteAsync(
        Guid id, string userId, CancellationToken ct = default)
    {
        var r = await db.AgendamentosRecorrentes
            .FirstOrDefaultAsync(x => x.AgendamentoRecorrenteId == id && !x.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento recorrente não encontrado.");

        r.IsDeleted = true;
        r.DeletedAt = DateTime.UtcNow;
        r.DeletedBy = userId;
        await db.SaveChangesAsync(ct);
    }

    private static readonly string[] NomesDiasSemana =
        ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

    private static readonly Dictionary<FrequenciaRecorrencia, string> NomesFrequencia = new()
    {
        [FrequenciaRecorrencia.Semanal]   = "Semanal",
        [FrequenciaRecorrencia.Quinzenal] = "Quinzenal",
        [FrequenciaRecorrencia.Mensal]    = "Mensal",
    };

    private static AgendamentoRecorrenteDto MapearRecorrenteDto(AgendamentoRecorrente r) =>
        new(r.AgendamentoRecorrenteId,
            r.TutorId, r.Tutor?.Usuario?.Nome ?? string.Empty,
            r.PetId, r.Pet?.Nome ?? string.Empty,
            r.Pet?.Especie.ToString() ?? string.Empty,
            r.ServicoId, r.Servico?.Nome,
            (int)r.DiaSemana, NomesDiasSemana[(int)r.DiaSemana],
            r.HoraInicio.ToString("HH:mm"),
            r.Frequencia, NomesFrequencia.GetValueOrDefault(r.Frequencia, r.Frequencia.ToString()),
            r.DataInicio, r.DataFim,
            r.Ativo, r.Observacoes, r.CreatedAt);

    private static bool BloqueadoPorBloqueio(
        DateOnly data, TimeOnly slotInicio, TimeOnly slotFim,
        List<BloqueioAgenda> bloqueios)
    {
        return bloqueios.Any(b =>
        {
            if (b.DataInicio > data || b.DataFim < data) return false;
            if (b.DiaTodo) return true;
            if (!b.HoraInicio.HasValue || !b.HoraFim.HasValue) return true;
            return slotInicio < b.HoraFim.Value && slotFim > b.HoraInicio.Value;
        });
    }

    private void ValidarDataAgendamento(DateTime dataHoraInicio, ConfiguracaoAgenda config)
    {
        if (dataHoraInicio <= DateTime.UtcNow)
            throw new ValidationException(["O agendamento deve ser para uma data/hora futura."]);

        var limite = DateTime.UtcNow.AddDays(config.LimiteReservasAntecipacaoDias);
        if (dataHoraInicio > limite)
            throw new ValidationException(
                [$"Agendamentos só podem ser feitos com até {config.LimiteReservasAntecipacaoDias} dias de antecedência."]);

        var data = DateOnly.FromDateTime(dataHoraInicio);
        var diaCfg = config.DiasSemana.FirstOrDefault(d => d.DiaSemana == data.DayOfWeek && d.Ativo);
        if (diaCfg is null)
            throw new ValidationException(["Esta data não possui horários disponíveis configurados."]);
    }

    private async Task ValidarDisponibilidadeAsync(
        DateTime inicio, DateTime fim, Guid? excluirId,
        ConfiguracaoAgenda config, CancellationToken ct)
    {
        var data = DateOnly.FromDateTime(inicio);
        var bloqueios = await db.BloqueiosAgenda
            .AsNoTracking()
            .Where(b => !b.IsDeleted && b.DataInicio <= data && b.DataFim >= data)
            .ToListAsync(ct);

        var hora = TimeOnly.FromDateTime(inicio);
        var horaFim = TimeOnly.FromDateTime(fim);

        if (BloqueadoPorBloqueio(data, hora, horaFim, bloqueios))
            throw new ConflictException("Horário bloqueado pela agenda.");

        var conflito = await db.Agendamentos.AnyAsync(a =>
            !a.IsDeleted
            && a.Status != StatusAgendamento.Cancelado
            && (excluirId == null || a.AgendamentoId != excluirId)
            && a.DataHoraInicio < fim
            && a.DataHoraFim > inicio, ct);

        if (conflito)
            throw new ConflictException("Horário não disponível. Escolha outro slot.");
    }

    private static AgendamentoDto MapearDto(Agendamento a) =>
        new(a.AgendamentoId, a.TutorId,
            a.Tutor?.Usuario?.Nome ?? string.Empty,
            a.PetId, a.Pet?.Nome ?? string.Empty,
            a.Pet?.Especie.ToString() ?? string.Empty,
            a.ServicoId, a.Servico?.Nome,
            a.PrecoFixado,
            a.DataHoraInicio, a.DataHoraFim,
            a.Status, a.Status.ToString(),
            a.Observacoes, a.MotivoCancelamento,
            a.Ficha is not null,
            a.CreatedAt);

    private static ConfiguracaoAgendaDto MapearConfigDto(ConfiguracaoAgenda c)
    {
        var nomesDias = new[] { "Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado" };
        return new ConfiguracaoAgendaDto(
            c.Id, c.DuracaoSlotMinutos, c.IntervaloEntreSlotMinutos,
            c.LimiteReservasAntecipacaoDias, c.CancelamentoMinimoHoras,
            c.DiasSemana.OrderBy(d => d.DiaSemana).Select(d =>
                new ConfiguracaoDiaSemanaDto(
                    d.Id, (int)d.DiaSemana,
                    nomesDias[(int)d.DiaSemana],
                    d.HoraInicio.ToString("HH:mm"),
                    d.HoraFim.ToString("HH:mm"),
                    d.Ativo)));
    }
}

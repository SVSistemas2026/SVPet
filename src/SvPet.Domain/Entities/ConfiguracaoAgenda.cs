namespace SvPet.Domain.Entities;

// Singleton — sempre Id = 1, criado no seed
public class ConfiguracaoAgenda : BaseEntity
{
    public int Id { get; set; }

    /// <summary>Duração de cada slot em minutos.</summary>
    public int DuracaoSlotMinutos { get; set; } = 60;

    /// <summary>Intervalo (gap) entre slots em minutos.</summary>
    public int IntervaloEntreSlotMinutos { get; set; } = 15;

    /// <summary>Quantos dias à frente o tutor pode agendar.</summary>
    public int LimiteReservasAntecipacaoDias { get; set; } = 30;

    /// <summary>Horas mínimas de antecedência para o tutor cancelar.</summary>
    public int CancelamentoMinimoHoras { get; set; } = 2;

    public ICollection<ConfiguracaoDiaSemana> DiasSemana { get; set; } = [];
}

public class ConfiguracaoDiaSemana : BaseEntity
{
    public int Id { get; set; }
    public int ConfiguracaoAgendaId { get; set; }
    public ConfiguracaoAgenda Configuracao { get; set; } = null!;

    /// <summary>DayOfWeek (0=Domingo … 6=Sábado).</summary>
    public DayOfWeek DiaSemana { get; set; }

    /// <summary>Horário de início em UTC.</summary>
    public TimeOnly HoraInicio { get; set; }

    /// <summary>Horário de fim em UTC.</summary>
    public TimeOnly HoraFim { get; set; }

    public bool Ativo { get; set; } = true;
}

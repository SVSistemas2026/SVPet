using SvPet.Domain.Enums;

namespace SvPet.Domain.Entities;

/// <summary>Agendamento fixo do "clubinho" — pet associado com dia/hora recorrente.</summary>
public class AgendamentoRecorrente : SoftDeleteEntity
{
    public Guid AgendamentoRecorrenteId { get; set; }

    public Guid TutorId { get; set; }
    public Tutor Tutor { get; set; } = null!;

    public Guid PetId { get; set; }
    public Pet Pet { get; set; } = null!;

    public Guid? ServicoId { get; set; }
    public Servico? Servico { get; set; }

    /// <summary>Dia da semana fixo (DayOfWeek).</summary>
    public DayOfWeek DiaSemana { get; set; }

    /// <summary>Horário de início (UTC).</summary>
    public TimeOnly HoraInicio { get; set; }

    public FrequenciaRecorrencia Frequencia { get; set; } = FrequenciaRecorrencia.Semanal;

    public DateOnly DataInicio { get; set; }
    public DateOnly DataFim   { get; set; }

    public bool Ativo { get; set; } = true;

    public string? Observacoes { get; set; }
}

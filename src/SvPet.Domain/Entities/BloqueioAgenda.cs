namespace SvPet.Domain.Entities;

public class BloqueioAgenda : SoftDeleteEntity
{
    public Guid BloqueioId { get; set; }

    public DateOnly DataInicio { get; set; }
    public DateOnly DataFim { get; set; }

    /// <summary>Null quando DiaTodo = true.</summary>
    public TimeOnly? HoraInicio { get; set; }
    public TimeOnly? HoraFim { get; set; }

    public bool DiaTodo { get; set; } = true;

    public string Motivo { get; set; } = string.Empty;
}

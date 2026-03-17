using SvPet.Domain.Enums;

namespace SvPet.Domain.Entities;

public class Pet : SoftDeleteEntity
{
    public Guid PetId { get; set; }

    public Guid TutorId { get; set; }
    public Tutor Tutor { get; set; } = null!;

    public string Nome { get; set; } = string.Empty;
    public Especie Especie { get; set; }
    public string? Raca { get; set; }
    public DateOnly? DataNascimento { get; set; }
    public string? Observacoes { get; set; }
    public string? FotoUrl { get; set; }

    public bool Clubinho { get; set; } = false;
    public DateOnly? UltimaVacina { get; set; }
    public DateOnly? UltimoVermifugo { get; set; }
}

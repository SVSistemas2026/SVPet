using SvPet.Domain.Enums;

namespace SvPet.Application.DTOs.Pets;

public record PetDto(
    Guid PetId,
    Guid TutorId,
    string Nome,
    Especie Especie,
    string EspecieNome,
    string? Raca,
    DateOnly? DataNascimento,
    int? IdadeAnos,
    string? Observacoes,
    string? FotoUrl,
    bool Clubinho,
    DateOnly? UltimaVacina,
    DateOnly? UltimoVermifugo,
    DateTime CreatedAt
);

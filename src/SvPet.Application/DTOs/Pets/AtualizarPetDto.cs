using SvPet.Domain.Enums;

namespace SvPet.Application.DTOs.Pets;

public record AtualizarPetDto(
    string Nome,
    Especie Especie,
    string? Raca,
    DateOnly? DataNascimento,
    string? Observacoes,
    string? FotoUrl,
    bool Clubinho = false,
    DateOnly? UltimaVacina = null,
    DateOnly? UltimoVermifugo = null
);

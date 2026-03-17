using SvPet.Domain.Enums;

namespace SvPet.Application.DTOs.Tutores;

public record CriarTutorAdminDto(
    string Nome,
    string Email,
    string Senha,
    string? Telefone,
    string? Cidade,
    string? Estado
);

public record TutorDto(
    Guid TutorId,
    string UsuarioId,
    string Nome,
    string Email,
    string? Telefone,
    string? Cep,
    string? Logradouro,
    string? Numero,
    string? Complemento,
    string? Bairro,
    string? Cidade,
    string? Estado,
    int TotalPets,
    DateTime CreatedAt
);

// Versão resumida para listagens
public record TutorResumoDto(
    Guid TutorId,
    string Nome,
    string Email,
    string? Telefone,
    string? Cidade,
    string? Estado,
    int TotalPets,
    DateTime CreatedAt
);

// Pet resumido para uso dentro de ClienteComPetsDto
public record PetResumoClienteDto(
    Guid PetId,
    string Nome,
    Especie Especie,
    string EspecieNome,
    string? Raca,
    int? IdadeAnos,
    bool Clubinho,
    DateOnly? UltimaVacina,
    DateOnly? UltimoVermifugo
);

// Tutor com lista de pets para a tela de Clientes
public record ClienteComPetsDto(
    Guid TutorId,
    string Nome,
    string Email,
    string? Telefone,
    string? Cidade,
    string? Estado,
    int TotalPets,
    DateTime CreatedAt,
    IReadOnlyList<PetResumoClienteDto> Pets
);

// DTO para criar tutor + primeiro pet em uma única chamada
public record CriarClienteDto(
    // Dados do tutor
    string NomeTutor,
    string Email,
    string Senha,
    string? Telefone,
    string? Cidade,
    string? Estado,
    // Dados do pet
    string NomePet,
    Especie Especie,
    string? Raca,
    DateOnly DataNascimento,
    bool Clubinho,
    DateOnly? UltimaVacina,
    DateOnly? UltimoVermifugo
);

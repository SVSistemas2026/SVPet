namespace SvPet.Application.DTOs.Funcionarios;

public record FuncionarioDto(
    Guid FuncionarioId,
    string UsuarioId,
    string Nome,
    string Email,
    string? Cargo,
    string[]? Especialidades,
    bool Ativo,
    DateTime CreatedAt
);

public record CriarFuncionarioDto(
    string Nome,
    string Email,
    string Senha,
    string? Cargo,
    string? Especialidades
);

public record AtualizarFuncionarioDto(
    string Nome,
    string? Cargo,
    string? Especialidades
);

public record ResetarSenhaDto(
    string NovaSenha
);

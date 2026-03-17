using FluentValidation;
using SvPet.Application.DTOs.Auth;
using SvPet.Domain.Enums;

namespace SvPet.Application.Validators.Auth;

public class CriarUsuarioRequestValidator : AbstractValidator<CriarUsuarioRequestDto>
{
    public CriarUsuarioRequestValidator()
    {
        RuleFor(x => x.Nome).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Senha).NotEmpty().MinimumLength(8)
            .Matches("[A-Z]").Matches("[a-z]").Matches("[0-9]").Matches("[^a-zA-Z0-9]");
        RuleFor(x => x.Perfil)
            .NotEmpty()
            .Must(p => PerfilUsuario.Todos.Contains(p))
            .WithMessage($"Perfil deve ser um de: {string.Join(", ", PerfilUsuario.Todos)}");
    }
}

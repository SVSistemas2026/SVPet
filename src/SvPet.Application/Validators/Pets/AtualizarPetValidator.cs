using FluentValidation;
using SvPet.Application.DTOs.Pets;

namespace SvPet.Application.Validators.Pets;

public class AtualizarPetValidator : AbstractValidator<AtualizarPetDto>
{
    public AtualizarPetValidator()
    {
        RuleFor(x => x.Nome).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Especie).IsInEnum().WithMessage("Espécie inválida.");
        RuleFor(x => x.Raca).MaximumLength(100).When(x => x.Raca is not null);
        RuleFor(x => x.DataNascimento)
            .Must(d => d is null || d.Value <= DateOnly.FromDateTime(DateTime.UtcNow))
            .WithMessage("Data de nascimento não pode ser futura.");
        RuleFor(x => x.Observacoes).MaximumLength(2000).When(x => x.Observacoes is not null);
        RuleFor(x => x.FotoUrl).MaximumLength(500).When(x => x.FotoUrl is not null);
    }
}

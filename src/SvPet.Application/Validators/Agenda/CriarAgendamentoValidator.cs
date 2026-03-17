using FluentValidation;
using SvPet.Application.DTOs.Agenda;

namespace SvPet.Application.Validators.Agenda;

public class CriarAgendamentoValidator : AbstractValidator<CriarAgendamentoDto>
{
    public CriarAgendamentoValidator()
    {
        RuleFor(x => x.PetId).NotEmpty().WithMessage("Pet é obrigatório.");
        RuleFor(x => x.DataHoraInicio)
            .NotEmpty()
            .Must(d => d.Kind == DateTimeKind.Utc)
            .WithMessage("DataHoraInicio deve estar em UTC.")
            .GreaterThan(DateTime.UtcNow)
            .WithMessage("A data/hora deve ser futura.");
        RuleFor(x => x.Observacoes).MaximumLength(500).When(x => x.Observacoes is not null);
    }
}

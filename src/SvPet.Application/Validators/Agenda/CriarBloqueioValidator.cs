using FluentValidation;
using SvPet.Application.DTOs.Agenda;

namespace SvPet.Application.Validators.Agenda;

public class CriarBloqueioValidator : AbstractValidator<CriarBloqueioDto>
{
    public CriarBloqueioValidator()
    {
        RuleFor(x => x.DataInicio).NotEmpty();
        RuleFor(x => x.DataFim)
            .NotEmpty()
            .GreaterThanOrEqualTo(x => x.DataInicio)
            .WithMessage("DataFim não pode ser anterior a DataInicio.");
        RuleFor(x => x.Motivo).NotEmpty().MaximumLength(300);

        When(x => !x.DiaTodo, () =>
        {
            RuleFor(x => x.HoraInicio)
                .NotEmpty().WithMessage("HoraInicio obrigatória quando não é bloqueio de dia todo.")
                .Matches(@"^\d{2}:\d{2}$").WithMessage("Formato inválido. Use HH:mm.");
            RuleFor(x => x.HoraFim)
                .NotEmpty().WithMessage("HoraFim obrigatória quando não é bloqueio de dia todo.")
                .Matches(@"^\d{2}:\d{2}$").WithMessage("Formato inválido. Use HH:mm.")
                .Must((dto, horaFim) =>
                {
                    if (dto.HoraInicio is null || horaFim is null) return true;
                    return TimeOnly.Parse(horaFim) > TimeOnly.Parse(dto.HoraInicio);
                }).WithMessage("HoraFim deve ser posterior a HoraInicio.");
        });
    }
}

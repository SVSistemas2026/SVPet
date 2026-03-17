using FluentValidation;
using SvPet.Application.DTOs.Agenda;

namespace SvPet.Application.Validators.Agenda;

public class SalvarConfiguracaoValidator : AbstractValidator<SalvarConfiguracaoAgendaDto>
{
    public SalvarConfiguracaoValidator()
    {
        RuleFor(x => x.DuracaoSlotMinutos)
            .InclusiveBetween(15, 480)
            .WithMessage("Duração do slot deve ser entre 15 e 480 minutos.");
        RuleFor(x => x.IntervaloEntreSlotMinutos)
            .InclusiveBetween(0, 120)
            .WithMessage("Intervalo deve ser entre 0 e 120 minutos.");
        RuleFor(x => x.LimiteReservasAntecipacaoDias)
            .InclusiveBetween(1, 365);
        RuleFor(x => x.CancelamentoMinimoHoras)
            .InclusiveBetween(0, 72);
        RuleFor(x => x.DiasSemana).NotNull();
        RuleForEach(x => x.DiasSemana).ChildRules(d =>
        {
            d.RuleFor(x => x.DiaSemana).InclusiveBetween(0, 6);
            d.RuleFor(x => x.HoraInicio)
                .NotEmpty().Matches(@"^\d{2}:\d{2}$");
            d.RuleFor(x => x.HoraFim)
                .NotEmpty().Matches(@"^\d{2}:\d{2}$")
                .Must((dto, hf) => TimeOnly.Parse(hf) > TimeOnly.Parse(dto.HoraInicio))
                .WithMessage("HoraFim deve ser posterior a HoraInicio.");
        });
    }
}

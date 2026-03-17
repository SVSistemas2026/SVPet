using FluentValidation;
using SvPet.Application.DTOs.Servicos;

namespace SvPet.Application.Validators.Servicos;

public class CriarServicoValidator : AbstractValidator<CriarServicoDto>
{
    public CriarServicoValidator()
    {
        RuleFor(x => x.Nome)
            .NotEmpty().WithMessage("Nome é obrigatório.")
            .MaximumLength(200);

        RuleFor(x => x.Preco)
            .GreaterThanOrEqualTo(0).WithMessage("Preço não pode ser negativo.");

        RuleFor(x => x.DuracaoMinutos)
            .InclusiveBetween(15, 480).WithMessage("Duração deve estar entre 15 e 480 minutos.");
    }
}

public class AtualizarServicoValidator : AbstractValidator<AtualizarServicoDto>
{
    public AtualizarServicoValidator()
    {
        RuleFor(x => x.Nome)
            .NotEmpty().WithMessage("Nome é obrigatório.")
            .MaximumLength(200);

        RuleFor(x => x.Preco)
            .GreaterThanOrEqualTo(0).WithMessage("Preço não pode ser negativo.");

        RuleFor(x => x.DuracaoMinutos)
            .InclusiveBetween(15, 480).WithMessage("Duração deve estar entre 15 e 480 minutos.");
    }
}

using FluentValidation;
using SvPet.Application.DTOs.Financeiro;

namespace SvPet.Application.Validators.Financeiro;

public class CriarLancamentoValidator : AbstractValidator<CriarLancamentoDto>
{
    public CriarLancamentoValidator()
    {
        RuleFor(x => x.Descricao).NotEmpty().MaximumLength(300);
        RuleFor(x => x.Valor).GreaterThan(0).WithMessage("Valor deve ser maior que zero.");
        RuleFor(x => x.CategoriaId).NotEmpty();
        RuleFor(x => x.DataLancamento).NotEmpty();
    }
}

public class AtualizarLancamentoValidator : AbstractValidator<AtualizarLancamentoDto>
{
    public AtualizarLancamentoValidator()
    {
        RuleFor(x => x.Descricao).NotEmpty().MaximumLength(300);
        RuleFor(x => x.Valor).GreaterThan(0);
        RuleFor(x => x.CategoriaId).NotEmpty();
    }
}

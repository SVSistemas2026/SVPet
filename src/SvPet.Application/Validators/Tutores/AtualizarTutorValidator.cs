using FluentValidation;
using SvPet.Application.DTOs.Tutores;

namespace SvPet.Application.Validators.Tutores;

public class AtualizarTutorValidator : AbstractValidator<AtualizarTutorDto>
{
    public AtualizarTutorValidator()
    {
        RuleFor(x => x.Telefone).MaximumLength(20).When(x => x.Telefone is not null);
        RuleFor(x => x.Cep).MaximumLength(9).When(x => x.Cep is not null);
        RuleFor(x => x.Logradouro).MaximumLength(200).When(x => x.Logradouro is not null);
        RuleFor(x => x.Numero).MaximumLength(20).When(x => x.Numero is not null);
        RuleFor(x => x.Complemento).MaximumLength(100).When(x => x.Complemento is not null);
        RuleFor(x => x.Bairro).MaximumLength(100).When(x => x.Bairro is not null);
        RuleFor(x => x.Cidade).MaximumLength(100).When(x => x.Cidade is not null);
        RuleFor(x => x.Estado)
            .Length(2).WithMessage("Estado deve ter 2 caracteres (UF).")
            .When(x => x.Estado is not null);
    }
}

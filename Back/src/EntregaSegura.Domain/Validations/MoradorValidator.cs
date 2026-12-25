using FluentValidation;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Validations;

public class MoradorValidator : AbstractValidator<Morador>
{
    public MoradorValidator()
    {
        RuleFor(m => m.Ramal)
            .InclusiveBetween(1, 9999).WithMessage("O campo {PropertyName} deve estar entre {From} e {To}");

        RuleFor(m => m.UnidadeId)
            .GreaterThan(0).WithMessage("O campo {PropertyName} precisa ser fornecido");
    }
}

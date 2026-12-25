using FluentValidation;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Validations;

public class UnidadeValidator : AbstractValidator<Unidade>
{
    public UnidadeValidator()
    {
        RuleFor(u => u.Bloco)
            .InclusiveBetween(1, Condominio.MaximoDeBlocos)
            .WithMessage("O campo {PropertyName} deve estar entre {From} e {To}");

        RuleFor(u => u.Numero)
            .InclusiveBetween(1, Condominio.MaximoDeUnidadesPorAndar)
            .WithMessage("O campo {PropertyName} deve estar entre {From} e {To}");

        RuleFor(u => u.Andar)
            .InclusiveBetween(1, Condominio.MaximoDeAndares)
            .WithMessage("O campo {PropertyName} deve estar entre {From} e {To}");

        RuleFor(u => u.CondominioId)
            .GreaterThan(0).WithMessage("O campo {PropertyName} precisa ser fornecido");
    }
}

using FluentValidation;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Validations.Helpers;

namespace EntregaSegura.Domain.Validations;

public class CondominioValidator : AbstractValidator<Condominio>
{
    public CondominioValidator()
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(c => c.Nome)
            .NotEmpty().WithMessage("O campo {PropertyName} deve ser fornecido")
            .Length(2, 100).WithMessage("O campo {PropertyName} deve ter entre {MinLength} e {MaxLength} caracteres");

        RuleFor(c => c.Cnpj)
            .NotEmpty().WithMessage("O campo {PropertyName} deve ser fornecido")
            .Must(CNPJValidation.ValidarCNPJ).WithMessage("O campo {PropertyName} fornecido é inválido");

        RuleFor(c => c.Telefone)
            .NotEmpty().WithMessage("O campo {PropertyName} deve ser fornecido")
            .Must(TelefoneValidation.ValidarTelefone).WithMessage("O campo {PropertyName} fornecido é inválido");

        RuleFor(c => c.Email)
            .NotEmpty().WithMessage("O campo {PropertyName} deve ser fornecido")
            .MaximumLength(100).WithMessage("O campo {PropertyName} deve ter no máximo {MaxLength} caracteres")
            .EmailAddress().WithMessage("O campo {PropertyName} fornecido é inválido");

        RuleFor(c => c.Cep)
            .NotEmpty().WithMessage("O campo {PropertyName} deve ser fornecido")
            .Matches(@"\A[0-9]{8}\z").WithMessage("O campo {PropertyName} deve ter 8 números");

        RuleFor(c => c.Logradouro)
            .NotEmpty().WithMessage("O campo {PropertyName} deve ser fornecido")
            .Length(2, 100).WithMessage("O campo {PropertyName} deve ter entre {MinLength} e {MaxLength} caracteres");

        RuleFor(c => c.Numero)
            .InclusiveBetween(1, 9999).WithMessage("O campo {PropertyName} deve estar entre {From} e {To}");

        RuleFor(c => c.Bairro)
            .NotEmpty().WithMessage("O campo {PropertyName} deve ser fornecido")
            .Length(2, 50).WithMessage("O campo {PropertyName} deve ter entre {MinLength} e {MaxLength} caracteres");

        RuleFor(c => c.Cidade)
            .NotEmpty().WithMessage("O campo {PropertyName} deve ser fornecido")
            .Length(2, 50).WithMessage("O campo {PropertyName} deve ter entre {MinLength} e {MaxLength} caracteres");

        RuleFor(c => c.Estado)
            .NotEmpty().WithMessage("O campo {PropertyName} deve ser fornecido")
            .Must(EstadoValidation.ValidarEstado).WithMessage("O campo {PropertyName} fornecido não é um estado válido");

        RuleFor(c => c.DiasParaAtraso).InclusiveBetween(1, 30)
            .WithMessage("O prazo de atraso deve ser de 1 a 30 dias.");
        RuleFor(c => c.HorasParaLembrete).InclusiveBetween(0, 720)
            .WithMessage("O prazo do lembrete deve ser de 0 a 720 horas.");

        RuleFor(c => c.QuantidadeBlocos)
            .InclusiveBetween(1, Condominio.MaximoDeBlocos)
            .WithMessage("O campo {PropertyName} deve estar entre {From} e {To}");

        RuleFor(c => c.QuantidadeUnidades)
            .InclusiveBetween(1, Condominio.MaximoDeUnidadesPorAndar)
            .WithMessage("O campo {PropertyName} deve estar entre {From} e {To}");

        RuleFor(c => c.QuantidadeAndares)
            .InclusiveBetween(1, Condominio.MaximoDeAndares)
            .WithMessage("O campo {PropertyName} deve estar entre {From} e {To}");
    }
}

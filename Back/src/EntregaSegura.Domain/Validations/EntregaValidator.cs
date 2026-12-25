using FluentValidation;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Validations;

public class EntregaValidator : AbstractValidator<Entrega>
{
    public EntregaValidator(DateOnly hoje)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(e => e.DataRecebimento)
            .NotEmpty().WithMessage("O campo {PropertyName} precisa ser fornecido")
            .LessThanOrEqualTo(hoje).WithMessage("O campo {PropertyName} não pode ser maior que a data atual");

        RuleFor(e => e.Descricao)
            .NotEmpty().WithMessage("O campo {PropertyName} precisa ser fornecido")
            .Length(2, 100).WithMessage("O campo {PropertyName} precisa ter entre {MinLength} e {MaxLength} caracteres");

        RuleFor(e => e.Status)
            .IsInEnum().WithMessage("O campo {PropertyName} precisa ser fornecido");

        RuleFor(e => e.TransportadoraId)
            .GreaterThan(0).WithMessage("O campo {PropertyName} precisa ser fornecido");

        RuleFor(e => e.MoradorId)
            .GreaterThan(0).WithMessage("O campo {PropertyName} precisa ser fornecido");

        RuleFor(e => e.FuncionarioId)
            .GreaterThan(0).WithMessage("O campo {PropertyName} precisa ser fornecido");

        RuleFor(e => e.Observacoes)
            .MaximumLength(300).WithMessage("O campo {PropertyName} deve ter no máximo {MaxLength} caracteres")
            .When(e => !string.IsNullOrEmpty(e.Observacoes));
    }
}

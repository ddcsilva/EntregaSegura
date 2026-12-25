using FluentValidation;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Domain.Validations;

public class FuncionarioValidator : AbstractValidator<Funcionario>
{
    public FuncionarioValidator(DateOnly hoje)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(f => f.Cargo)
            .IsInEnum().WithMessage("O campo {PropertyName} precisa ser fornecido");

        RuleFor(f => f.CondominioId)
            .GreaterThan(0).WithMessage("O campo {PropertyName} precisa ser fornecido");

        RuleFor(f => f.DataAdmissao)
            .NotEmpty().WithMessage("O campo {PropertyName} precisa ser fornecido")
            .LessThanOrEqualTo(hoje).WithMessage("O campo {PropertyName} precisa ser menor ou igual à data atual");

        RuleFor(f => f.DataDemissao)
            .GreaterThanOrEqualTo(f => f.DataAdmissao).WithMessage("O campo {PropertyName} precisa ser maior ou igual à data de admissão")
            .LessThanOrEqualTo(hoje).WithMessage("O campo {PropertyName} precisa ser menor ou igual à data atual")
            .When(f => f.DataDemissao.HasValue);
    }
}

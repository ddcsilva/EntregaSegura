using FluentValidation;

namespace EntregaSegura.Domain.Validations;

public class SenhaValidator : AbstractValidator<string>
{
    public const int TamanhoMaximo = 100;

    public SenhaValidator()
    {
        RuleFor(senha => senha)
            .MinimumLength(8).WithMessage("A senha deve conter no mínimo {MinLength} caracteres.")
            .MaximumLength(TamanhoMaximo).WithMessage("A senha deve conter no máximo {MaxLength} caracteres.")
            .Matches("[a-z]").WithMessage("A senha deve conter pelo menos uma letra minúscula.")
            .Matches("[A-Z]").WithMessage("A senha deve conter pelo menos uma letra maiúscula.")
            .Matches("[0-9]").WithMessage("A senha deve conter pelo menos um número.")
            .Matches(@"[^a-zA-Z0-9\s]").WithMessage("A senha deve conter pelo menos um caractere especial.");
    }
}

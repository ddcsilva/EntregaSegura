import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Sessao } from '@app/core/sessao/sessao';
import { Avisos } from '@app/core/avisos/avisos';
import { MatCard, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatCard,
    MatCardTitle,
    MatCardContent,
    FormsModule,
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatInput,
    MatIcon,
    MatSuffix,
    MatError,
    MatButton,
    MatProgressSpinner
  ]
})
export class Login {
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly autenticacaoService = inject(Sessao);
  private readonly mensagens = inject(Avisos);

  public carregando = false;
  public readonly formulario: FormGroup = this.formBuilder.group({
    login: ['', Validators.required],
    senha: ['', Validators.required]
  });

  public entrar(): void {
    if (this.formulario.invalid || this.carregando) return;

    this.carregando = true;

    this.autenticacaoService
      .autenticar(this.formulario.value)
      .pipe(finalize(() => (this.carregando = false)))
      .subscribe({
        next: () => this.router.navigate(['/entregas']),
        error: erro => {
          // Mantém o login digitado, para corrigir só a senha
          this.formulario.get('senha')?.reset('');
          this.mensagens.erro(erro);
        }
      });
  }
}

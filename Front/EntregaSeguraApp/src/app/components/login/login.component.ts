import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AutenticacaoService } from '@app/services/autenticacao.service';
import { MensagensService } from '@app/shared/services/mensagens.service';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LoginComponent {
  public carregando = false;
  public readonly formulario: FormGroup = this.formBuilder.group({
    login: ['', Validators.required],
    senha: ['', Validators.required]
  });

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly router: Router,
    private readonly autenticacaoService: AutenticacaoService,
    private readonly mensagens: MensagensService
  ) { }

  public entrar(): void {
    if (this.formulario.invalid || this.carregando) return;

    this.carregando = true;

    this.autenticacaoService.autenticar(this.formulario.value).pipe(finalize(() => this.carregando = false)).subscribe({
      next: () => this.router.navigate(['/entregas']),
      error: erro => {
        // Mantém o login digitado, para corrigir só a senha
        this.formulario.get('senha')?.reset('');
        this.mensagens.erro(erro);
      }
    });
  }
}

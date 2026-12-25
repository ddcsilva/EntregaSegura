import { Directive } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { finalize, switchMap } from 'rxjs';
import { CadastroDePessoa } from '@app/models/pessoa.model';
import { CadastroDePessoaService } from '@app/services/cadastro-de-pessoa.service';
import { ValidadorCampos } from '../helpers/validador-campos';
import { FormularioBaseComponent } from './formulario-base.component';

/** Moradores e funcionários: pessoas que recebem por e-mail um acesso ao sistema. */
@Directive()
export abstract class FormularioDePessoaComponent<T extends CadastroDePessoa> extends FormularioBaseComponent<T> {
  protected abstract override readonly service: CadastroDePessoaService<T>;

  public get pessoa(): FormGroup {
    return this.formulario.get('pessoa') as FormGroup;
  }

  public reenviarAcesso(): void {
    this.dialogos.confirmar({
      titulo: 'Reenviar acesso',
      mensagem: 'Deseja gerar uma nova senha provisória e enviá-la por e-mail?',
      informacaoAdicional: 'A senha atual deixará de funcionar e as sessões abertas serão encerradas.'
    }).pipe(switchMap(() => {
      this.spinner.show();
      return this.service.reenviarAcesso(this.id).pipe(finalize(() => this.spinner.hide()));
    })).subscribe({
      next: () => this.mensagens.sucesso('Os dados de acesso foram enviados por e-mail.'),
      error: erro => this.mensagens.erro(erro)
    });
  }

  protected criarGrupoPessoa(): FormGroup {
    return this.formBuilder.group({
      nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      cpf: ['', [Validators.required, ValidadorCampos.cpf]],
      telefone: ['', [Validators.required, ValidadorCampos.telefone]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]]
    });
  }

  protected descrever(registro: T): string {
    return registro.pessoa.nome;
  }

  protected override aoSalvar(salvo: T): void {
    if (salvo.acessoEnviado === false) {
      this.mensagens.aviso('Não foi possível enviar o e-mail com os dados de acesso. Abra o cadastro e use "Reenviar acesso".');
    }
  }
}

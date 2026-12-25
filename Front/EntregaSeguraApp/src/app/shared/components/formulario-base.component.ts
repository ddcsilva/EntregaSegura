import { Directive, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, finalize } from 'rxjs';
import { CrudService } from '@app/services/crud.service';
import { obterMensagemDeErro } from '../helpers/mensagem-de-erro';
import { DialogosService } from '../services/dialogos.service';
import { MensagensService } from '../services/mensagens.service';

/** Criação e edição de um registro. A rota termina com `novo` ou com o id. */
@Directive()
export abstract class FormularioBaseComponent<T extends { id: number }> implements OnInit {
  public titulo = '';
  public formulario!: FormGroup;
  public id = 0;
  public salvando = false;

  /** Dados salvos. Nulo em um novo registro ou enquanto carrega. */
  public registro: T | null = null;

  protected abstract readonly service: CrudService<T>;
  protected abstract readonly rotaDaLista: string;
  protected abstract readonly tituloDeCriacao: string;

  protected readonly formBuilder = inject(FormBuilder);
  protected readonly mensagens = inject(MensagensService);
  protected readonly dialogos = inject(DialogosService);
  protected readonly spinner = inject(NgxSpinnerService);
  protected readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  public get novo(): boolean {
    return this.id === 0;
  }

  ngOnInit(): void {
    // Sem parâmetro quando a rota de criação é declarada à parte, com permissões próprias
    const parametro = this.route.snapshot.paramMap.get('id') ?? 'novo';

    this.id = parametro === 'novo' ? 0 : Number(parametro);
    this.formulario = this.criarFormulario();
    this.titulo = this.novo ? this.tituloDeCriacao : 'Edição';

    if (!this.novo) this.carregar();
  }

  public salvar(): void {
    if (this.salvando) return;

    if (this.formulario.invalid) {
      // Mostra o que falta preencher, em vez de não responder ao clique
      this.formulario.markAllAsTouched();
      return;
    }

    const dados = { ...this.obterDados(), id: this.id } as T;
    const operacao = this.novo ? this.service.criar(dados) : this.service.atualizar(this.id, dados);

    this.salvando = true;
    this.spinner.show();

    operacao.pipe(finalize(() => {
      this.salvando = false;
      this.spinner.hide();
    })).subscribe({
      next: salvo => {
        this.mensagens.sucesso('Registro salvo com sucesso!');
        this.aoSalvar(salvo);
        this.router.navigate([this.rotaDaLista]);
      },
      error: erro => this.mensagens.erro(erro)
    });
  }

  /** Volta ao estado inicial: vazio em um novo registro, ou os dados salvos em uma edição. */
  public limpar(): void {
    this.formulario.reset(this.criarFormulario().getRawValue());

    if (this.registro) this.preencher(this.registro);
  }

  public erroDe(campo: string): string {
    return obterMensagemDeErro(this.formulario.get(campo));
  }

  protected abstract criarFormulario(): FormGroup;

  /** Texto exibido no título durante a edição. */
  protected abstract descrever(registro: T): string;

  protected preencher(registro: T): void {
    this.formulario.patchValue(registro);
  }

  protected obterDados(): Partial<T> {
    return this.formulario.getRawValue();
  }

  /** Chamado depois de salvar, antes de voltar para a lista. */
  protected aoSalvar(_: T): void { }

  /** Carrega os itens de uma lista de seleção. */
  protected carregarOpcoes<O>(consulta: Observable<O[]>, aoCarregar: (opcoes: O[]) => void): void {
    consulta.subscribe({
      next: aoCarregar,
      error: erro => this.mensagens.erro(erro)
    });
  }

  private carregar(): void {
    this.spinner.show();

    this.service.obterPorId(this.id).pipe(finalize(() => this.spinner.hide())).subscribe({
      next: registro => {
        this.registro = registro;
        this.titulo = `Edição: ${this.descrever(registro)}`;
        this.preencher(registro);
      },
      error: erro => {
        this.mensagens.erro(erro);
        this.router.navigate([this.rotaDaLista]);
      }
    });
  }
}

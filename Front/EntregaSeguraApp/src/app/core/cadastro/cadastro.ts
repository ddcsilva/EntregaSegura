import {
  afterNextRender,
  Injector,
  computed,
  ElementRef,
  DestroyRef,
  effect,
  inject,
  linkedSignal,
  Signal
} from '@angular/core';
import { disabled, FieldState, FieldTree, form, SchemaPath, SchemaPathTree } from '@angular/forms/signals';
import { ActivatedRoute, CanDeactivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';
import { Avisos } from '@app/core/avisos/avisos';
import { Sessao } from '@app/core/sessao/sessao';
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { TelaDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';

/** @template T Registro da API. @template M Valores do formulário. */
export interface OpcoesDoCadastro<T extends { id: number }, M extends object> {
  api: ApiDeCadastro<T>;
  /** Nulo em um novo registro. */
  id: Signal<number | null>;
  rotaDaLista: string;
  tituloDeCriacao: string;
  valoresIniciais: M;
  regras: (campos: SchemaPathTree<M>) => void;
  paraFormulario: (registro: T) => M;
  paraApi: (valores: M) => Partial<T>;
  /** Texto exibido no título durante a edição. */
  descrever: (registro: T) => string;
  /** Registros que a API não deixa mais alterar são exibidos sem edição. */
  bloqueado?: (registro: T) => boolean;
  /** Chamado depois de salvar, antes de voltar para a lista. */
  aoSalvar?: (salvo: T, novo: boolean) => void;
}

export interface Cadastro<T, M> extends TelaDeFormulario<M> {
  /** Dados salvos. Nulo em um novo registro ou enquanto carrega. */
  readonly registro: Signal<T | null>;
  readonly novo: Signal<boolean>;
}

/** Criação e edição de um registro. Chame em um contexto de injeção, como o campo de um componente. */
export function criarCadastro<T extends { id: number }, M extends object>(
  opcoes: OpcoesDoCadastro<T, M>
): Cadastro<T, M> {
  const { api, id } = opcoes;
  const mapa = Number(inject(ActivatedRoute).snapshot.queryParamMap.get('mapa'));
  const rotaDaLista = Number.isSafeInteger(mapa) && mapa > 0 ? '/condominios/' + mapa + '/mapa' : opcoes.rotaDaLista;
  const avisos = inject(Avisos);
  const router = inject(Router);
  const estadoDaLista = inject(EstadoDaLista);
  const tela = inject(DestroyRef);
  const injector = inject(Injector);
  const raiz = inject<ElementRef<HTMLElement>>(ElementRef);

  const consulta = api.obterPorId(id);
  const registro = computed(() => (consulta.hasValue() ? (consulta.value() as T) : null));
  const novo = computed(() => id() === null);
  const somenteLeitura = computed(() => {
    const atual = registro();
    return atual !== null && (opcoes.bloqueado?.(atual) ?? false);
  });

  const valoresSalvos = computed(() => {
    const atual = registro();
    return atual ? opcoes.paraFormulario(atual) : opcoes.valoresIniciais;
  });

  const formulario = form(
    linkedSignal(valoresSalvos),
    campos => {
      // Enquanto carrega, o que fosse digitado seria substituído pela resposta
      disabled(campos as SchemaPath<M>, { when: () => somenteLeitura() || (!novo() && registro() === null) });
      opcoes.regras(campos);
    },
    {
      submission: {
        action: salvar,
        onInvalid: () => {
          for (const erro of formulario().errorSummary()) (erro.fieldTree() as FieldState<unknown>).markAsTouched();
          afterNextRender(
            () => {
              if (tela.destroyed) return;
              const primeiro = raiz.nativeElement.querySelector<HTMLElement>(
                'input[aria-invalid="true"],textarea[aria-invalid="true"],mat-select[aria-invalid="true"],app-campo-autocomplete.invalido input'
              );
              if (primeiro) {
                // Evita que a lista de sugestões cubra as outras mensagens de validação.
                if (formulario().errorSummary().length > 1) primeiro.dataset['validacao'] = 'true';
                primeiro.focus();
                delete primeiro.dataset['validacao'];
              } else formulario().errorSummary()[0]?.fieldTree().focusBoundControl();
            },
            { injector }
          );
        }
      }
    }
  ) as FieldTree<M>;

  effect(() => {
    const erro = consulta.error();
    if (!erro) return;

    avisos.erro(erro);
    voltar();
  });

  return {
    formulario,
    registro,
    novo,
    somenteLeitura,
    rotaDeVolta: rotaDaLista,
    titulo: computed(() => {
      const atual = registro();
      if (novo()) return opcoes.tituloDeCriacao;
      if (!atual) return 'Edição';
      return `${somenteLeitura() ? 'Detalhes' : 'Edição'}: ${opcoes.descrever(atual)}`;
    }),
    alterado: computed(() => formulario().dirty() && !formulario().submitting()),
    limpar: () => (formulario() as FieldState<M>).reset(valoresSalvos())
  };

  async function salvar(): Promise<undefined> {
    const criando = novo();
    const dados = opcoes.paraApi(formulario().value());

    try {
      const salvo = await firstValueFrom(criando ? api.criar(dados) : api.atualizar(id()!, dados));

      formulario().reset();
      avisos.sucesso('Registro salvo com sucesso!');
      opcoes.aoSalvar?.(salvo, criando);
      voltar();
    } catch (erro) {
      avisos.erro(erro);
    }
  }

  function voltar(): void {
    // A pessoa pode ter saído antes da resposta: ela não deve ser trazida de volta
    if (!tela.destroyed) router.navigate([rotaDaLista], { queryParams: estadoDaLista.ultimo(rotaDaLista) });
  }
}

/** Para o `transform` do parâmetro `id` da rota. */
export function lerId(parametro: string | undefined): number | null {
  return parametro === undefined ? null : Number(parametro);
}

/** Pergunta antes de descartar o que foi digitado. */
export const alteracoesNaoSalvasGuard: CanDeactivateFn<{ cadastro: { alterado: Signal<boolean> } }> = tela => {
  // Sem sessão não há como salvar, e a tela precisa sair do ar
  if (!tela.cadastro.alterado() || !inject(Sessao).estaAutenticado()) return true;

  return inject(Dialogos).perguntar({
    titulo: 'Sair sem salvar?',
    mensagem: 'O que você digitou será perdido.',
    acao: 'Sair sem salvar',
    perigosa: true
  });
};
